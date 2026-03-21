import React from 'react';
import { MessageCircle, Send, Facebook, Linkedin, Instagram } from 'lucide-react';

export default function SocialShare() {
  const currentUrl = window.location.href;
  
  const shareLinks = [
    {
      name: 'WhatsApp',
      icon: <MessageCircle className="w-6 h-6" />,
      url: `https://wa.me/?text=${encodeURIComponent(currentUrl)}`,
      color: 'bg-[#25D366]',
      hover: 'hover:bg-[#128C7E]'
    },
    {
      name: 'Telegram',
      icon: <Send className="w-6 h-6" />,
      url: `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}`,
      color: 'bg-[#0088cc]',
      hover: 'hover:bg-[#006699]'
    },
    {
      name: 'Facebook',
      icon: <Facebook className="w-6 h-6" />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
      color: 'bg-[#1877F2]',
      hover: 'hover:bg-[#0d65d9]'
    },
    {
      name: 'LinkedIn',
      icon: <Linkedin className="w-6 h-6" />,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`,
      color: 'bg-[#0A66C2]',
      hover: 'hover:bg-[#084d91]'
    },
    {
      name: 'Instagram',
      icon: <Instagram className="w-6 h-6" />,
      url: 'https://www.instagram.com/',
      color: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
      hover: 'hover:opacity-90'
    }
  ];

  return (
    <div className="fixed left-0 top-1/2 -translate-y-1/2 z-50 hidden md:flex flex-col gap-1">
      {shareLinks.map((link) => (
        <a
          key={link.name}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${link.color} ${link.hover} text-white p-3 transition-all duration-300 transform hover:translate-x-2 flex items-center justify-center shadow-lg first:rounded-tr-lg last:rounded-br-lg`}
          title={`שתף ב-${link.name}`}
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
}
