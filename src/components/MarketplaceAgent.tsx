import React, { useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { GoogleGenAI } from "@google/genai";

const MarketplaceAgent: React.FC = () => {
  useEffect(() => {
    // Listen for active products that haven't been processed by the social agent
    const q = query(
      collection(db, 'products'),
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      for (const change of snapshot.docChanges()) {
        if (change.type === 'added' || (change.type === 'modified' && change.doc.data().status === 'active')) {
          const product = { id: change.doc.id, ...change.doc.data() } as Product;
          
          // Check if we already created social posts for this product
          const pubCheck = query(
            collection(db, 'social_publications'),
            where('productId', '==', product.id),
            limit(1)
          );
          const pubSnap = await getDocs(pubCheck);
          
          if (pubSnap.empty) {
            console.log(`[Agent] New active product detected: ${product.name}. Generating social posts...`);
            await generateSocialPosts(product);
          }
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const generateSocialPosts = async (product: Product) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3-flash-preview";
      
      const prompt = `
        You are a social media marketing expert for WORKROCKS, a professional marketplace.
        Generate 4 different social media posts (Facebook, Instagram, LinkedIn, Telegram) for the following product:
        Name: ${product.name}
        Description: ${product.description}
        Price: ${product.price}
        Category: ${product.category}
        URL: ${window.location.origin}/marketplace/product/${product.id}

        Return the response in JSON format:
        {
          "Facebook": "caption here",
          "Instagram": "caption here",
          "LinkedIn": "caption here",
          "Telegram": "caption here"
        }
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const captions = JSON.parse(response.text || '{}');
      const platforms = ['Facebook', 'Instagram', 'LinkedIn', 'Telegram'];

      for (const platform of platforms) {
        await addDoc(collection(db, 'social_publications'), {
          productId: product.id,
          platform,
          content: captions[platform] || `Check out ${product.name} on WORKROCKS!`,
          status: 'pending', // In a real app, a worker would pick this up and post
          scheduledAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          metadata: {
            productName: product.name,
            price: product.price
          }
        });
      }
      
      console.log(`[Agent] Successfully generated social posts for ${product.name}`);
    } catch (error) {
      console.error('[Agent] Error generating social posts:', error);
    }
  };

  return null; // Background component
};

export default MarketplaceAgent;

// Helper to fix orderBy issue if index is missing
import { orderBy } from 'firebase/firestore';
