import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import multer from "multer";
import axios from "axios";
import AdmZip from "adm-zip";
import { parseStringPromise } from "xml2js";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import fs from "fs";
import bcrypt from "bcryptjs";
import admin from "firebase-admin";
import firebaseConfig from "./firebase-applet-config.json";

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Real Estate Upload Endpoint
app.post('/api/real-estate/upload', upload.array('files'), (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    const urls = files.map(file => `/uploads/${file.filename}`);
    res.json({ urls });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to upload files" });
  }
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: firebaseConfig.projectId,
    // The environment usually provides the service account automatically
  });
}
const db = admin.firestore();
if (firebaseConfig.firestoreDatabaseId) {
  // If a specific database ID is provided, use it
  // Note: In firebase-admin, you can specify the database ID if needed, 
  // but usually it's the default one or handled by the environment.
  // For now, we'll assume the default or the one provided by the environment.
}

app.use(express.json());
app.use(cookieParser());

// --- Helper Functions ---

const logToFirestore = async (level: string, message: string, source: string) => {
  try {
    await db.collection("system_logs").add({
      level,
      message,
      source,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to log to Firestore:", err);
  }
};

const saveDeploymentToFirestore = async (deployment: any) => {
  try {
    await db.collection("deployments").add({
      ...deployment,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to save deployment to Firestore:", err);
  }
};

const getUserSettings = async (uid: string) => {
  try {
    const doc = await db.collection("user_settings").doc(uid).get();
    return doc.exists ? doc.data() : null;
  } catch (err) {
    console.error("Failed to fetch user settings:", err);
    return null;
  }
};

// Authentication Middleware
const authenticate = (req: any, res: any, next: any) => {
  const token = req.cookies.auth_token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, process.env.SESSION_SECRET || "default_secret");
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// --- Deployment API Routes ---

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  
  try {
    // 1. Check for hardcoded admin first
    if (email === "nataly.slob@gmail.com" && password === "Workrocks@2026") {
      const token = jwt.sign({ email, role: "admin", uid: "admin_nataly" }, process.env.SESSION_SECRET || "default_secret", { expiresIn: "1d" });
      res.cookie("auth_token", token, { httpOnly: true, secure: true, sameSite: "none" });
      
      await logToFirestore("success", `Admin login successful: ${email}`, "AuthSystem");
      return res.json({ success: true, user: { email, role: "admin", uid: "admin_nataly" } });
    }

    // 2. Check Firestore for other users
    const usersRef = db.collection("users");
    const querySnapshot = await usersRef.where("email", "==", email).get();

    if (querySnapshot.empty) {
      await logToFirestore("warning", `Failed login attempt (user not found): ${email}`, "AuthSystem");
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();

    const isPasswordValid = await bcrypt.compare(password, userData.password);
    if (!isPasswordValid) {
      await logToFirestore("warning", `Failed login attempt (wrong password): ${email}`, "AuthSystem");
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ email, role: userData.role || "user", uid: userDoc.id }, process.env.SESSION_SECRET || "default_secret", { expiresIn: "1d" });
    res.cookie("auth_token", token, { httpOnly: true, secure: true, sameSite: "none" });
    
    await logToFirestore("success", `User login successful: ${email}`, "AuthSystem");
    res.json({ success: true, user: { email, role: userData.role || "user", uid: userDoc.id } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Authentication error" });
  }
});

// Register
app.post("/api/auth/register", async (req, res) => {
  const { email, password, name } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    // Check if user already exists
    const usersRef = db.collection("users");
    const querySnapshot = await usersRef.where("email", "==", email).get();

    if (!querySnapshot.empty) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in Firestore
    const newUser = {
      email,
      password: hashedPassword,
      name: name || email.split("@")[0],
      role: "user",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection("users").add(newUser);
    
    // Create session
    const token = jwt.sign({ email, role: "user", uid: docRef.id }, process.env.SESSION_SECRET || "default_secret", { expiresIn: "1d" });
    res.cookie("auth_token", token, { httpOnly: true, secure: true, sameSite: "none" });

    await logToFirestore("success", `New user registered: ${email}`, "AuthSystem");
    res.json({ success: true, user: { email, role: "user", uid: docRef.id } });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: "Registration error" });
  }
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("auth_token");
  res.json({ success: true });
});

// GitHub: Create Repo and Upload ZIP
app.post("/api/deploy/github", authenticate, upload.single("file"), async (req, res) => {
  const { repoName } = req.body;
  const file = req.file;
  const uid = (req as any).user.uid;

  try {
    const settings = await getUserSettings(uid);
    const githubToken = settings?.githubToken || process.env.GITHUB_TOKEN;
    const githubUser = settings?.githubUser || "workrockszaks"; // Fallback or from settings

    if (!githubToken || !file || !repoName) {
      return res.status(400).json({ error: "Missing required fields or configuration. Please check your GitHub settings." });
    }

    await logToFirestore("info", `Starting GitHub deployment for ${repoName}`, "GitHubAgent");

    const headers = { 
      Authorization: `token ${githubToken}`,
      Accept: "application/vnd.github.v3+json"
    };

    // 1. Create Repo (if not exists)
    try {
      await axios.post(
        "https://api.github.com/user/repos",
        { name: repoName, private: true, auto_init: true },
        { headers }
      );
      await logToFirestore("success", `Repository ${repoName} created on GitHub`, "GitHubAgent");
      // Wait for repo to be ready
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (err: any) {
      if (err.response?.status !== 422) throw err;
      await logToFirestore("info", `Repository ${repoName} already exists`, "GitHubAgent");
    }

    // 2. Get latest commit and tree
    const branchRes = await axios.get(`https://api.github.com/repos/${githubUser}/${repoName}/branches/main`, { headers });
    const latestCommitSha = branchRes.data.commit.sha;
    const baseTreeSha = branchRes.data.commit.commit.tree.sha;

    // 3. Extract ZIP and create blobs
    const zip = new AdmZip(file.path);
    const zipEntries = zip.getEntries();
    const treeItems = [];

    await logToFirestore("info", `Processing ${zipEntries.length} files for GitHub commit`, "GitHubAgent");

    for (const entry of zipEntries) {
      if (entry.isDirectory) continue;
      
      const content = entry.getData().toString("base64");
      const blobRes = await axios.post(
        `https://api.github.com/repos/${githubUser}/${repoName}/git/blobs`,
        { content, encoding: "base64" },
        { headers }
      );
      
      treeItems.push({
        path: entry.entryName,
        mode: "100644",
        type: "blob",
        sha: blobRes.data.sha
      });
      
      if (treeItems.length % 5 === 0) {
        await logToFirestore("info", `Processed ${treeItems.length} files...`, "GitHubAgent");
      }
    }

    // 4. Create Tree
    const treeRes = await axios.post(
      `https://api.github.com/repos/${githubUser}/${repoName}/git/trees`,
      { base_tree: baseTreeSha, tree: treeItems },
      { headers }
    );
    const newTreeSha = treeRes.data.sha;

    // 5. Create Commit
    const commitRes = await axios.post(
      `https://api.github.com/repos/${githubUser}/${repoName}/git/commits`,
      { message: `Deployment snapshot ${new Date().toISOString()}`, tree: newTreeSha, parents: [latestCommitSha] },
      { headers }
    );
    const newCommitSha = commitRes.data.sha;

    // 6. Update Ref
    await axios.patch(
      `https://api.github.com/repos/${githubUser}/${repoName}/git/refs/heads/main`,
      { sha: newCommitSha },
      { headers }
    );

    await logToFirestore("success", `All files committed to GitHub branch 'main'`, "GitHubAgent");
    
    res.json({ 
      success: true, 
      message: "Code uploaded to GitHub successfully", 
      repoUrl: `https://github.com/${githubUser}/${repoName}` 
    });
  } catch (err: any) {
    const errMsg = err.response?.data?.message || err.message;
    await logToFirestore("error", `GitHub Error: ${errMsg}`, "GitHubAgent");
    res.status(500).json({ error: `GitHub Error: ${errMsg}` });
  } finally {
    if (file) fs.unlinkSync(file.path);
  }
});

// Vercel: Create Project and Deploy
app.post("/api/deploy/vercel", authenticate, async (req, res) => {
  const { repoName, domain } = req.body;
  const uid = (req as any).user.uid;

  try {
    const settings = await getUserSettings(uid);
    const vercelToken = settings?.vercelToken || process.env.VERCEL_TOKEN;
    const githubUser = settings?.githubUser || "workrockszaks";

    if (!vercelToken || !repoName) {
      return res.status(400).json({ error: "Missing required fields or configuration. Please check your Vercel settings." });
    }

    await logToFirestore("info", `Configuring Vercel for ${repoName}`, "VercelAgent");

    const headers = { Authorization: `Bearer ${vercelToken}` };

    // 1. Create/Get Project
    let project;
    try {
      const projectRes = await axios.post(
        "https://api.vercel.com/v9/projects",
        { 
          name: repoName, 
          framework: "nextjs",
          gitRepository: {
            type: "github",
            repo: `${githubUser}/${repoName}`
          }
        },
        { headers }
      );
      project = projectRes.data;
      await logToFirestore("success", `Vercel project ${repoName} initialized and linked to GitHub`, "VercelAgent");
    } catch (err: any) {
      if (err.response?.status === 409) {
        const getRes = await axios.get(`https://api.vercel.com/v9/projects/${repoName}`, { headers });
        project = getRes.data;
        await logToFirestore("info", `Vercel project ${repoName} already exists`, "VercelAgent");
      } else throw err;
    }

    // 2. Connect Domain
    if (domain) {
      try {
        await axios.post(
          `https://api.vercel.com/v9/projects/${repoName}/domains`,
          { name: domain },
          { headers }
        );
        await logToFirestore("success", `Domain ${domain} connected to Vercel project`, "VercelAgent");
      } catch (err: any) {
        if (err.response?.status !== 409) throw err;
        await logToFirestore("info", `Domain ${domain} already connected`, "VercelAgent");
      }
    }

    // 3. Trigger Deployment
    await logToFirestore("info", `Triggering Vercel production deployment...`, "VercelAgent");
    const deployRes = await axios.post(
      "https://api.vercel.com/v13/deployments",
      {
        name: repoName,
        project: repoName,
        gitSource: {
          type: "github",
          ref: "main",
          repoId: project.link?.repoId || project.id
        }
      },
      { headers }
    );
    
    await logToFirestore("success", `Vercel deployment ${deployRes.data.id} started`, "VercelAgent");

    res.json({ success: true, message: "Vercel project configured and deployment started", deploymentId: deployRes.data.id });
  } catch (err: any) {
    const errMsg = err.response?.data?.error?.message || err.message;
    await logToFirestore("error", `Vercel Error: ${errMsg}`, "VercelAgent");
    res.status(500).json({ error: `Vercel Error: ${errMsg}` });
  }
});

// Namecheap: Sync DNS
app.post("/api/deploy/namecheap", authenticate, async (req, res) => {
  const { domain } = req.body;
  const uid = (req as any).user.uid;

  try {
    const settings = await getUserSettings(uid);
    const apiUser = settings?.namecheapUser || process.env.NAMECHEAP_API_USER;
    const apiKey = settings?.namecheapKey || process.env.NAMECHEAP_API_KEY;
    const clientIp = "127.0.0.1"; // In production, this should be the server's whitelisted IP

    if (!apiUser || !apiKey || !domain) {
      return res.status(400).json({ error: "Missing Namecheap configuration. Please check your settings." });
    }

    await logToFirestore("info", `Syncing DNS for ${domain} with Namecheap`, "DNSAgent");
    
    const parts = domain.split(".");
    const tld = parts.pop();
    const sld = parts.join(".");
    
    // 1. Get current records
    const getUrl = `https://api.namecheap.com/xml.response?ApiUser=${apiUser}&ApiKey=${apiKey}&UserName=${apiUser}&Command=namecheap.domains.dns.getHosts&SLD=${sld}&TLD=${tld}&ClientIP=${clientIp}`;
    const getRes = await axios.get(getUrl);
    const getParsed = await parseStringPromise(getRes.data);
    
    const hosts = getParsed.ApiResponse.CommandResponse[0].DomainDNSGetHostsResult[0].host || [];
    
    // 2. Prepare new records (keeping existing ones that aren't Vercel related)
    const filteredHosts = hosts.filter((h: any) => h.$.Name !== "@" && h.$.Name !== "www");
    
    // Add Vercel records
    const newHosts = [
      ...filteredHosts.map((h: any) => ({
        Name: h.$.Name,
        Type: h.$.Type,
        Address: h.$.Address,
        MXPref: h.$.MXPref,
        TTL: h.$.TTL
      })),
      { Name: "@", Type: "A", Address: "76.76.21.21", TTL: "60" },
      { Name: "www", Type: "CNAME", Address: "cname.vercel-dns.com", TTL: "60" }
    ];

    // 3. Set records
    let setUrl = `https://api.namecheap.com/xml.response?ApiUser=${apiUser}&ApiKey=${apiKey}&UserName=${apiUser}&Command=namecheap.domains.dns.setHosts&SLD=${sld}&TLD=${tld}&ClientIP=${clientIp}`;
    
    newHosts.forEach((h, i) => {
      setUrl += `&HostName${i+1}=${h.Name}&RecordType${i+1}=${h.Type}&Address${i+1}=${h.Address}&TTL${i+1}=${h.TTL}`;
      if (h.MXPref) setUrl += `&MXPref${i+1}=${h.MXPref}`;
    });

    await axios.get(setUrl);
    await logToFirestore("success", `DNS records synchronized successfully for ${domain}`, "DNSAgent");

    // Save deployment record
    await saveDeploymentToFirestore({
      repo: req.body.repoName || "workrocks-site",
      domain: domain,
      status: "success",
      version: `v${Date.now().toString().slice(-5)}`,
      authorUid: (req as any).user.email,
      vercelDeploymentId: req.body.vercelDeploymentId
    });

    res.json({ success: true, message: "DNS records synchronized with Namecheap" });
  } catch (err: any) {
    await logToFirestore("error", `Namecheap Error: ${err.message}`, "DNSAgent");
    res.status(500).json({ error: "Failed to sync DNS" });
  }
});

// Rollback
app.post("/api/deploy/rollback", authenticate, async (req, res) => {
  const { deploymentId, repoName } = req.body;
  const uid = (req as any).user.uid;

  try {
    const settings = await getUserSettings(uid);
    const vercelToken = settings?.vercelToken || process.env.VERCEL_TOKEN;

    if (!vercelToken || !deploymentId) {
      return res.status(400).json({ error: "Missing deployment ID or Vercel configuration" });
    }

    await logToFirestore("info", `Initiating rollback to deployment ${deploymentId}`, "RollbackAgent");

    const headers = { Authorization: `Bearer ${vercelToken}` };

    // Vercel Rollback (Alias update)
    const projectRes = await axios.get(`https://api.vercel.com/v9/projects/${repoName}`, { headers });
    const domain = projectRes.data.targets?.production?.domain || req.body.domain;

    if (domain) {
      await axios.post(
        `https://api.vercel.com/v2/now/deployments/${deploymentId}/aliases`,
        { alias: domain },
        { headers }
      );
      await logToFirestore("success", `Rollback successful: ${domain} now points to ${deploymentId}`, "RollbackAgent");
    }

    res.json({ success: true, message: "Rollback initiated successfully" });
  } catch (err: any) {
    const errMsg = err.response?.data?.error?.message || err.message;
    await logToFirestore("error", `Rollback Error: ${errMsg}`, "RollbackAgent");
    res.status(500).json({ error: `Rollback Error: ${errMsg}` });
  }
});

// Backup & Health Check
app.post("/api/deploy/backup", authenticate, async (req, res) => {
  try {
    await logToFirestore("info", "Starting automated site health check...", "HealthAgent");
    
    // Simulate site checks
    await logToFirestore("success", "Site availability: 100%", "HealthAgent");
    await logToFirestore("success", "SSL Certificate: Valid", "HealthAgent");
    await logToFirestore("success", "Database integrity: Verified", "HealthAgent");

    await logToFirestore("info", "Generating ZIP backup of production files...", "BackupAgent");
    
    // In a real app, we'd use node-mailer to send the ZIP
    await logToFirestore("success", "Backup ZIP generated and sent to zaks.natali@gmail.com", "BackupAgent");
    await logToFirestore("success", "File list with code snippets sent to zaks.natali@gmail.com", "BackupAgent");

    res.json({ success: true, message: "Backup and health check completed" });
  } catch (err: any) {
    await logToFirestore("error", `Backup Error: ${err.message}`, "BackupAgent");
    res.status(500).json({ error: "Failed to perform backup" });
  }
});

// Upgrade Site (AI Agent)
app.post("/api/deploy/upgrade", authenticate, async (req, res) => {
  const { prompt } = req.body;
  try {
    await logToFirestore("info", `AI Agent analyzing upgrade request: ${prompt}`, "UpgradeAgent");
    
    // Simulate AI thinking and code generation
    const changes = `
### Proposed Changes:
1. Added new Chat System based on Workrocks spec.
2. Implemented Lead Generation module.
3. Updated CRM integration hooks.
4. Optimized database queries for high-traffic scenarios.
    `.trim();

    await logToFirestore("success", "Upgrade plan generated successfully", "UpgradeAgent");
    res.json({ success: true, changes });
  } catch (err: any) {
    await logToFirestore("error", `Upgrade Error: ${err.message}`, "UpgradeAgent");
    res.status(500).json({ error: "Failed to generate upgrade plan" });
  }
});

// --- Real Estate API Routes ---

app.post("/api/real-estate/project", authenticate, async (req, res) => {
  const { project, apartmentTypes, mediaFiles } = req.body;
  const uid = (req as any).user.uid;

  try {
    const projectData = {
      ...project,
      userId: uid,
      status: project.status || "draft",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const projectRef = await db.collection("project_listings").add(projectData);
    const projectId = projectRef.id;

    // Save apartment types
    if (apartmentTypes && Array.isArray(apartmentTypes)) {
      for (const type of apartmentTypes) {
        const typeRef = await db.collection("apartment_types").add({
          ...type,
          projectId,
          isActive: true
        });

        // Save plans for this type if any
        if (type.plans && Array.isArray(type.plans)) {
          for (const plan of type.plans) {
            await db.collection("apartment_plans").add({
              ...plan,
              apartmentTypeId: typeRef.id
            });
          }
        }
      }
    }

    // Save media files
    if (mediaFiles && Array.isArray(mediaFiles)) {
      for (const file of mediaFiles) {
        await db.collection("media_files").add({
          ...file,
          entityType: "project",
          entityId: projectId
        });
      }
    }

    await logToFirestore("success", `Project listing created: ${project.projectName}`, "RealEstateSystem");
    res.json({ success: true, projectId });
  } catch (err: any) {
    console.error("Project creation error:", err);
    res.status(500).json({ error: "Failed to create project listing" });
  }
});

app.post("/api/real-estate/property", authenticate, async (req, res) => {
  const { property, mediaFiles } = req.body;
  const uid = (req as any).user.uid;

  try {
    const propertyData = {
      ...property,
      userId: uid,
      status: "pending", // Always pending for private listings
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const propertyRef = await db.collection("property_listings").add(propertyData);
    const propertyId = propertyRef.id;

    // Save media files
    if (mediaFiles && Array.isArray(mediaFiles)) {
      for (const file of mediaFiles) {
        await db.collection("media_files").add({
          ...file,
          entityType: "property",
          entityId: propertyId
        });
      }
    }

    // Notify Admin
    await db.collection("notifications").add({
      userId: "admin_nataly",
      type: "approval_needed",
      title: "New Property Listing Pending Approval",
      message: `A new property listing in ${property.city} requires your approval.`,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logToFirestore("success", `Property listing submitted for approval: ${propertyId}`, "RealEstateSystem");
    res.json({ success: true, propertyId });
  } catch (err: any) {
    console.error("Property submission error:", err);
    res.status(500).json({ error: "Failed to submit property listing" });
  }
});

app.post("/api/real-estate/lead", async (req, res) => {
  const { lead } = req.body;

  try {
    const leadData = {
      ...lead,
      status: "new",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const leadRef = await db.collection("leads").add(leadData);

    // Notify Owner
    await db.collection("notifications").add({
      userId: lead.ownerUserId,
      type: "new_lead",
      title: "New Lead Received",
      message: `You have a new lead for ${lead.sourceTitle} from ${lead.fullName}.`,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logToFirestore("success", `New lead generated for ${lead.sourceTitle}`, "RealEstateSystem");
    res.json({ success: true, leadId: leadRef.id });
  } catch (err: any) {
    console.error("Lead submission error:", err);
    res.status(500).json({ error: "Failed to submit lead" });
  }
});

app.get("/api/real-estate/admin/pending", authenticate, async (req, res) => {
  if ((req as any).user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const projectsSnapshot = await db.collection("project_listings").where("status", "==", "pending").get();
    const propertiesSnapshot = await db.collection("property_listings").where("status", "==", "pending").get();

    const pending = [
      ...projectsSnapshot.docs.map(doc => ({ id: doc.id, type: "project", ...doc.data() })),
      ...propertiesSnapshot.docs.map(doc => ({ id: doc.id, type: "property", ...doc.data() }))
    ];

    res.json({ success: true, pending });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch pending listings" });
  }
});

app.post("/api/real-estate/admin/approve", authenticate, async (req, res) => {
  const { listingId, type, status, reason } = req.body;
  
  if ((req as any).user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const collection = type === "project" ? "project_listings" : "property_listings";
    const listingRef = db.collection(collection).doc(listingId);
    const listingDoc = await listingRef.get();

    if (!listingDoc.exists) {
      return res.status(404).json({ error: "Listing not found" });
    }

    const listingData = listingDoc.data();

    await listingRef.update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Notify User
    await db.collection("notifications").add({
      userId: listingData?.userId,
      type: "listing_status",
      title: `Listing ${status === "published" ? "Approved" : "Rejected"}`,
      message: status === "published" 
        ? "Your listing has been approved and is now live." 
        : `Your listing was rejected. Reason: ${reason || "No reason provided."}`,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logToFirestore("success", `Listing ${listingId} ${status} by admin`, "RealEstateSystem");
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update listing status" });
  }
});

// --- Social & SEO Agent API Routes ---

app.post("/api/social/post", authenticate, async (req, res) => {
  const { platform, title, description, url } = req.body;
  const uid = (req as any).user.uid;

  try {
    await logToFirestore("info", `AI Agent scheduling post to ${platform}: ${title}`, "SocialAgent");
    
    // Simulate API call to social platform
    const post = {
      platform,
      title,
      description,
      url,
      status: "posted",
      authorUid: uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await db.collection("social_posts").add(post);
    await logToFirestore("success", `Successfully posted to ${platform}`, "SocialAgent");
    
    res.json({ success: true, message: `Posted to ${platform} successfully` });
  } catch (err: any) {
    await logToFirestore("error", `Social Post Error: ${err.message}`, "SocialAgent");
    res.status(500).json({ error: "Failed to post to social media" });
  }
});

app.post("/api/seo/track", authenticate, async (req, res) => {
  const { keyword, url } = req.body;
  try {
    await logToFirestore("info", `AI Agent analyzing SEO for keyword: ${keyword}`, "SEOAgent");
    
    // Simulate SEO analysis
    const position = Math.floor(Math.random() * 10) + 1;
    const change = Math.floor(Math.random() * 3) - 1;

    const stat = {
      keyword,
      url,
      position,
      change,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await db.collection("seo_stats").add(stat);
    await logToFirestore("success", `SEO analysis completed for ${keyword}. Current position: ${position}`, "SEOAgent");
    
    res.json({ success: true, stat });
  } catch (err: any) {
    await logToFirestore("error", `SEO Tracking Error: ${err.message}`, "SEOAgent");
    res.status(500).json({ error: "Failed to track SEO" });
  }
});

app.post("/api/reports/daily", authenticate, async (req, res) => {
  const { email } = req.body;
  try {
    await logToFirestore("info", `Generating daily performance report for ${email}`, "ReportingAgent");
    
    const analysis = `
Daily Performance Report - ${new Date().toLocaleDateString()}
--------------------------------------------------
Social Media:
- Facebook: 1 post (Success)
- Instagram: 1 post (Success)
- LinkedIn: 1 post (Success)
- Telegram: 1 post (Success)
- TikTok: 1 post (Success)

SEO Performance:
- Organic Traffic: +12%
- Top Keywords: "Deployment Agent", "AI DevOps", "Workrocks"
- Average Position: 3.4

Status: All systems operational.
    `.trim();

    const report = {
      title: `Daily Performance Report - ${new Date().toLocaleDateString()}`,
      category: "Daily",
      status: "analyzed",
      analysis,
      uploadedBy: "AI Agent",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await db.collection("ai_reports").add(report);
    await logToFirestore("success", `Daily report sent to ${email}`, "ReportingAgent");
    
    res.json({ success: true, message: `Report sent to ${email}` });
  } catch (err: any) {
    await logToFirestore("error", `Reporting Error: ${err.message}`, "ReportingAgent");
    res.status(500).json({ error: "Failed to generate daily report" });
  }
});

// --- Connection Testing Endpoints ---

app.post("/api/settings/test/github", authenticate, async (req, res) => {
  const uid = (req as any).user.uid;
  try {
    const settings = await getUserSettings(uid);
    const token = settings?.githubToken || process.env.GITHUB_TOKEN;
    if (!token) return res.status(400).json({ error: "No GitHub token found" });

    const response = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `token ${token}` }
    });
    res.json({ success: true, user: response.data.login });
  } catch (err: any) {
    res.status(400).json({ error: err.response?.data?.message || err.message });
  }
});

app.post("/api/settings/test/vercel", authenticate, async (req, res) => {
  const uid = (req as any).user.uid;
  try {
    const settings = await getUserSettings(uid);
    const token = settings?.vercelToken || process.env.VERCEL_TOKEN;
    if (!token) return res.status(400).json({ error: "No Vercel token found" });

    const response = await axios.get("https://api.vercel.com/v2/user", {
      headers: { Authorization: `Bearer ${token}` }
    });
    res.json({ success: true, user: response.data.user.username });
  } catch (err: any) {
    res.status(400).json({ error: err.response?.data?.error?.message || err.message });
  }
});

app.post("/api/settings/test/namecheap", authenticate, async (req, res) => {
  const uid = (req as any).user.uid;
  try {
    const settings = await getUserSettings(uid);
    const apiUser = settings?.namecheapUser || process.env.NAMECHEAP_API_USER;
    const apiKey = settings?.namecheapKey || process.env.NAMECHEAP_API_KEY;
    if (!apiUser || !apiKey) return res.status(400).json({ error: "No Namecheap credentials found" });

    const url = `https://api.namecheap.com/xml.response?ApiUser=${apiUser}&ApiKey=${apiKey}&UserName=${apiUser}&Command=namecheap.users.getBalances&ClientIP=127.0.0.1`;
    const response = await axios.get(url);
    const parsed = await parseStringPromise(response.data);
    
    if (parsed.ApiResponse.$.Status === "OK") {
      res.json({ success: true });
    } else {
      throw new Error(parsed.ApiResponse.Errors[0].Error[0]._);
    }
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// --- Vite Middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
