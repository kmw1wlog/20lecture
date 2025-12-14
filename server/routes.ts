import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPurchaseSchema, insertTokenTransactionSchema, insertReviewSchema } from "@shared/schema";
import { z } from "zod";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  generateEmbedding, 
  generateCourseEmbedding, 
  generateUserPreferenceVectors,
  cosineSimilarity,
  calculateSuitabilityScore 
} from "./services/embedding";

const signupSchema = z.object({
  email: z.string().email("올바른 이메일 형식이 아닙니다"),
  username: z.string().min(3, "아이디는 3자 이상이어야 합니다").max(20, "아이디는 20자 이하여야 합니다"),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다"),
});

const loginSchema = z.object({
  username: z.string().min(1, "아이디를 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Traditional auth routes (username/password)
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const parseResult = signupSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.errors[0].message });
      }
      
      const { email, username, password } = parseResult.data;
      
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "이미 사용 중인 이메일입니다" });
      }
      
      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ error: "이미 사용 중인 아이디입니다" });
      }
      
      const user = await storage.createUserWithCredentials(email, username, password);
      
      (req.session as any).userId = user.id;
      (req.session as any).authType = "credentials";
      
      res.json({ success: true, user: { id: user.id, username: user.username, email: user.email, firstName: user.firstName, lastName: user.lastName, tokenBalance: user.tokenBalance } });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ error: "회원가입에 실패했습니다" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const parseResult = loginSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.errors[0].message });
      }
      
      const { username, password } = parseResult.data;
      
      const user = await storage.verifyPassword(username, password);
      if (!user) {
        return res.status(401).json({ error: "아이디 또는 비밀번호가 올바르지 않습니다" });
      }
      
      (req.session as any).userId = user.id;
      (req.session as any).authType = "credentials";
      
      res.json({ success: true, user: { id: user.id, username: user.username, email: user.email, firstName: user.firstName, lastName: user.lastName, tokenBalance: user.tokenBalance, profileImageUrl: user.profileImageUrl } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "로그인에 실패했습니다" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "로그아웃에 실패했습니다" });
      }
      res.json({ success: true });
    });
  });

  // Auth routes (supports both Replit Auth and credentials)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Check for credentials-based session first
      if ((req.session as any)?.userId && (req.session as any)?.authType === "credentials") {
        const user = await storage.getUser((req.session as any).userId);
        if (user) {
          return res.json(user);
        }
      }
      
      // Fall back to Replit Auth
      if (req.user?.claims?.sub) {
        const userId = req.user.claims.sub;
        const user = await storage.getUser(userId);
        return res.json(user);
      }
      
      return res.status(401).json({ message: "Not authenticated" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Course routes
  app.get("/api/courses", async (req, res) => {
    const { category, featured, search } = req.query;
    
    let courses;
    if (search && typeof search === "string") {
      courses = await storage.searchCourses(search);
    } else if (featured === "true") {
      courses = await storage.getFeaturedCourses();
    } else if (category && typeof category === "string") {
      courses = await storage.getCoursesByCategory(category);
    } else {
      courses = await storage.getCourses();
    }
    
    res.json(courses);
  });

  app.get("/api/courses/:id", async (req, res) => {
    const course = await storage.getCourse(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json(course);
  });

  app.get("/api/courses/:id/videos", async (req, res) => {
    const videos = await storage.getVideos(req.params.id);
    res.json(videos);
  });

  app.get("/api/courses/:id/reviews", async (req, res) => {
    const reviews = await storage.getReviewsByCourse(req.params.id);
    const rating = await storage.getCourseAverageRating(req.params.id);
    
    const reviewsWithUsers = await Promise.all(
      reviews.map(async (review) => {
        const user = await storage.getUser(review.userId);
        return {
          ...review,
          user: user ? {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            profileImageUrl: user.profileImageUrl,
          } : undefined,
        };
      })
    );
    
    res.json({ 
      reviews: reviewsWithUsers, 
      averageRating: rating.count > 0 ? parseFloat(String(rating.avg)) : null, 
      reviewCount: rating.count 
    });
  });

  // Video routes
  app.get("/api/videos/:id", async (req, res) => {
    const video = await storage.getVideo(req.params.id);
    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }
    res.json(video);
  });

  app.get("/api/videos/:id/subtitles", async (req, res) => {
    const subtitles = await storage.getSubtitles(req.params.id);
    res.json(subtitles);
  });

  // User routes (protected)
  app.get("/api/users/:id", isAuthenticated, async (req: any, res) => {
    const requestedId = req.params.id;
    const sessionUserId = req.user.claims.sub;
    
    if (requestedId !== sessionUserId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const user = await storage.getUser(requestedId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/users/:id/creator", isAuthenticated, async (req: any, res) => {
    const requestedId = req.params.id;
    const sessionUserId = req.user?.claims?.sub || (req.session as any)?.userId;
    
    if (requestedId !== sessionUserId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const { isCreator } = req.body;
    const user = await storage.updateUserCreatorStatus(requestedId, isCreator);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  const updateProfileSchema = z.object({
    firstName: z.string().min(1, "이름을 입력해주세요").optional(),
    lastName: z.string().optional(),
    profileImageUrl: z.string().url("올바른 URL 형식이 아닙니다").optional().or(z.literal("")),
  });

  app.patch("/api/users/:id/profile", isAuthenticated, async (req: any, res) => {
    const requestedId = req.params.id;
    const sessionUserId = req.user?.claims?.sub || (req.session as any)?.userId;
    
    if (requestedId !== sessionUserId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const parseResult = updateProfileSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: parseResult.error.errors[0].message });
    }
    
    const profileData = parseResult.data;
    if (profileData.profileImageUrl === "") {
      profileData.profileImageUrl = undefined;
    }
    
    const user = await storage.updateUserProfile(requestedId, profileData);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  // Purchase routes (protected)
  app.get("/api/purchases/my", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const purchases = await storage.getPurchases(userId);
    res.json(purchases);
  });

  app.get("/api/users/:id/purchases", isAuthenticated, async (req: any, res) => {
    const requestedId = req.params.id;
    const sessionUserId = req.user.claims.sub;
    
    if (requestedId !== sessionUserId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const purchases = await storage.getPurchases(requestedId);
    res.json(purchases);
  });

  const purchaseRequestSchema = z.object({
    videoId: z.string().min(1),
  });

  app.post("/api/purchases", isAuthenticated, async (req: any, res) => {
    const parseResult = purchaseRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Invalid request body", details: parseResult.error.flatten() });
    }
    
    const userId = req.user.claims.sub;
    const { videoId } = parseResult.data;
    
    const result = await storage.atomicPurchaseVideo(userId, videoId);
    
    if (!result.success) {
      const statusCode = result.error === "Video not found" || result.error === "Course not found" || result.error === "User not found" ? 404 : 400;
      return res.status(statusCode).json({ 
        error: result.error, 
        ...(result.required !== undefined && { required: result.required }),
        ...(result.available !== undefined && { available: result.available })
      });
    }
    
    res.json(result.purchase);
  });

  // Token transaction routes (protected)
  app.get("/api/users/:id/transactions", isAuthenticated, async (req: any, res) => {
    const requestedId = req.params.id;
    const sessionUserId = req.user.claims.sub;
    
    if (requestedId !== sessionUserId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const transactions = await storage.getTokenTransactions(requestedId);
    res.json(transactions);
  });

  const tokenPurchaseSchema = z.object({
    amount: z.number().int().positive(),
    packageName: z.string().min(1),
  });

  app.post("/api/token-purchase", isAuthenticated, async (req: any, res) => {
    const parseResult = tokenPurchaseSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Invalid request body", details: parseResult.error.flatten() });
    }
    
    const userId = req.user.claims.sub;
    const { amount, packageName } = parseResult.data;
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    const updatedUser = await storage.updateUserTokenBalance(userId, amount);
    if (!updatedUser) {
      return res.status(400).json({ error: "Failed to update token balance" });
    }
    
    const transaction = await storage.createTokenTransaction({
      userId,
      amount,
      type: "purchase",
      description: `${packageName} 패키지 구매`,
    });
    
    res.json({ transaction, newBalance: updatedUser.tokenBalance });
  });

  // Subtitle routes (protected for mutations)
  app.post("/api/subtitles", isAuthenticated, async (req, res) => {
    const subtitle = await storage.createSubtitle(req.body);
    res.json(subtitle);
  });

  app.patch("/api/subtitles/:id", isAuthenticated, async (req, res) => {
    const subtitle = await storage.updateSubtitle(req.params.id, req.body);
    if (!subtitle) {
      return res.status(404).json({ error: "Subtitle not found" });
    }
    res.json(subtitle);
  });

  app.delete("/api/subtitles/:id", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteSubtitle(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Subtitle not found" });
    }
    res.json({ success: true });
  });

  // Review routes
  const reviewRequestSchema = z.object({
    courseId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    comment: z.string().optional(),
  });

  app.post("/api/reviews", isAuthenticated, async (req: any, res) => {
    const parseResult = reviewRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Invalid request body", details: parseResult.error.flatten() });
    }
    
    const userId = req.user.claims.sub;
    const { courseId, rating, comment } = parseResult.data;
    
    const existing = await storage.getReviewByUserAndCourse(userId, courseId);
    if (existing) {
      return res.status(400).json({ error: "You have already reviewed this course" });
    }
    
    const review = await storage.createReview({
      userId,
      courseId,
      rating,
      comment: comment || null,
    });
    
    res.json(review);
  });

  app.patch("/api/reviews/:id", isAuthenticated, async (req: any, res) => {
    const review = await storage.updateReview(req.params.id, req.body);
    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }
    res.json(review);
  });

  app.delete("/api/reviews/:id", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteReview(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Review not found" });
    }
    res.json({ success: true });
  });

  // Creator stats (protected)
  app.get("/api/creator/:id/stats", isAuthenticated, async (req: any, res) => {
    const requestedId = req.params.id;
    const sessionUserId = req.user.claims.sub;
    
    if (requestedId !== sessionUserId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const courses = await storage.getCoursesByCreator(requestedId);
    
    res.json({
      totalCourses: courses.length,
      totalEarnings: 1250,
      thisMonthEarnings: 320,
      totalSales: 156,
      thisMonthSales: 42,
      totalViews: 2340,
      subscribers: 89,
    });
  });

  // Vector search and embedding routes
  
  // Generate embeddings for a course
  app.post("/api/courses/:id/embedding", async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      
      const embeddingData = await generateCourseEmbedding({
        title: course.title,
        description: course.description,
        category: course.category,
        prerequisites: course.prerequisites,
        learningOutcomes: course.learningOutcomes,
      });
      
      const embedding = await storage.upsertCourseEmbedding({
        courseId: course.id,
        embeddingVector: embeddingData.embeddingVector,
        prerequisitesVector: embeddingData.prerequisitesVector,
        outcomesVector: embeddingData.outcomesVector,
        sourceText: embeddingData.sourceText,
      });
      
      res.json(embedding);
    } catch (error) {
      console.error("Error generating course embedding:", error);
      res.status(500).json({ error: "Failed to generate embedding" });
    }
  });

  // Generate embeddings for all courses (admin utility)
  app.post("/api/courses/embeddings/generate-all", async (req, res) => {
    try {
      const courses = await storage.getCourses();
      const results = [];
      
      for (const course of courses) {
        const embeddingData = await generateCourseEmbedding({
          title: course.title,
          description: course.description,
          category: course.category,
          prerequisites: course.prerequisites,
          learningOutcomes: course.learningOutcomes,
        });
        
        await storage.upsertCourseEmbedding({
          courseId: course.id,
          embeddingVector: embeddingData.embeddingVector,
          prerequisitesVector: embeddingData.prerequisitesVector,
          outcomesVector: embeddingData.outcomesVector,
          sourceText: embeddingData.sourceText,
        });
        
        results.push({ courseId: course.id, title: course.title });
      }
      
      res.json({ success: true, processed: results.length, courses: results });
    } catch (error) {
      console.error("Error generating all embeddings:", error);
      res.status(500).json({ error: "Failed to generate embeddings" });
    }
  });

  // Vector-based course search with suitability scores
  const vectorSearchSchema = z.object({
    query: z.string().min(1),
    category: z.string().optional(),
    limit: z.number().int().positive().default(20),
  });

  app.get("/api/search/vector", async (req: any, res) => {
    try {
      const query = req.query.query as string;
      const category = req.query.category as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }
      
      // Generate query embedding
      const queryVector = await generateEmbedding(query);
      
      // Get all course embeddings
      const embeddings = await storage.getAllCourseEmbeddings();
      
      // Get user preferences if authenticated
      let userPrefs = null;
      const userId = req.user?.claims?.sub || (req.session as any)?.userId;
      if (userId) {
        userPrefs = await storage.getUserPreferences(userId);
      }
      
      // Calculate similarity scores for each course
      const scoredCourses = await Promise.all(
        embeddings.map(async (emb) => {
          const course = await storage.getCourse(emb.courseId);
          if (!course) return null;
          
          // Filter by category if specified
          if (category && course.category !== category) return null;
          
          const suitabilityScore = calculateSuitabilityScore(
            queryVector,
            emb.embeddingVector,
            {
              outcomesVector: emb.outcomesVector || undefined,
              userLearnedVector: userPrefs?.learnedVector || undefined,
              userExcludedVector: userPrefs?.excludedVector || undefined,
              userGoalsVector: userPrefs?.goalsVector || undefined,
            }
          );
          
          return {
            ...course,
            suitabilityScore,
          };
        })
      );
      
      // Filter nulls, sort by score, and limit results
      const results = scoredCourses
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .sort((a, b) => b.suitabilityScore - a.suitabilityScore)
        .slice(0, limit);
      
      res.json(results);
    } catch (error) {
      console.error("Error in vector search:", error);
      res.status(500).json({ error: "Search failed" });
    }
  });

  // User preferences routes
  const userPreferencesSchema = z.object({
    learnedTopics: z.array(z.string()).optional(),
    excludedTopics: z.array(z.string()).optional(),
    learningGoals: z.array(z.string()).optional(),
  });

  app.get("/api/user/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const prefs = await storage.getUserPreferences(userId);
      res.json(prefs || {
        learnedTopics: [],
        excludedTopics: [],
        learningGoals: [],
      });
    } catch (error) {
      console.error("Error getting user preferences:", error);
      res.status(500).json({ error: "Failed to get preferences" });
    }
  });

  app.post("/api/user/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const parseResult = userPreferencesSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid request body", details: parseResult.error.flatten() });
      }
      
      const { learnedTopics, excludedTopics, learningGoals } = parseResult.data;
      
      // Generate vectors for preferences
      const vectors = await generateUserPreferenceVectors({
        learnedTopics,
        excludedTopics,
        learningGoals,
      });
      
      const prefs = await storage.upsertUserPreferences({
        userId,
        learnedTopics: learnedTopics || null,
        excludedTopics: excludedTopics || null,
        learningGoals: learningGoals || null,
        learnedVector: vectors.learnedVector,
        excludedVector: vectors.excludedVector,
        goalsVector: vectors.goalsVector,
      });
      
      res.json(prefs);
    } catch (error) {
      console.error("Error saving user preferences:", error);
      res.status(500).json({ error: "Failed to save preferences" });
    }
  });

  // Chapter routes
  app.get("/api/courses/:id/chapters", async (req, res) => {
    const chapters = await storage.getChapters(req.params.id);
    res.json(chapters);
  });

  const createChapterSchema = z.object({
    title: z.string().min(1, "챕터 제목을 입력해주세요"),
    description: z.string().optional(),
    orderIndex: z.number().int().min(0).default(0),
  });

  app.post("/api/courses/:id/chapters", isAuthenticated, async (req: any, res) => {
    const parseResult = createChapterSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Invalid request body", details: parseResult.error.flatten() });
    }
    
    const course = await storage.getCourse(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    
    const chapter = await storage.createChapter({
      courseId: req.params.id,
      title: parseResult.data.title,
      description: parseResult.data.description || null,
      orderIndex: parseResult.data.orderIndex,
    });
    
    res.json(chapter);
  });

  app.patch("/api/chapters/:id", isAuthenticated, async (req, res) => {
    const chapter = await storage.updateChapter(req.params.id, req.body);
    if (!chapter) {
      return res.status(404).json({ error: "Chapter not found" });
    }
    res.json(chapter);
  });

  app.delete("/api/chapters/:id", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteChapter(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Chapter not found" });
    }
    res.json({ success: true });
  });

  // Section routes
  app.get("/api/chapters/:id/sections", async (req, res) => {
    const sections = await storage.getSections(req.params.id);
    res.json(sections);
  });

  const createSectionSchema = z.object({
    type: z.enum(["video", "asset"]).default("video"),
    title: z.string().min(1, "섹션 제목을 입력해주세요"),
    description: z.string().optional(),
    orderIndex: z.number().int().min(0).default(0),
    videoId: z.string().optional(),
    assetUrl: z.string().optional(),
    duration: z.number().optional(),
    tokenPrice: z.number().int().min(0).default(0),
    isPreview: z.boolean().default(false),
  });

  app.post("/api/chapters/:id/sections", isAuthenticated, async (req: any, res) => {
    const parseResult = createSectionSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Invalid request body", details: parseResult.error.flatten() });
    }
    
    const chapter = await storage.getChapter(req.params.id);
    if (!chapter) {
      return res.status(404).json({ error: "Chapter not found" });
    }
    
    const section = await storage.createSection({
      chapterId: req.params.id,
      type: parseResult.data.type,
      title: parseResult.data.title,
      description: parseResult.data.description || null,
      orderIndex: parseResult.data.orderIndex,
      videoId: parseResult.data.videoId || null,
      assetUrl: parseResult.data.assetUrl || null,
      duration: parseResult.data.duration || null,
      tokenPrice: parseResult.data.tokenPrice,
      isPreview: parseResult.data.isPreview,
    });
    
    res.json(section);
  });

  app.patch("/api/sections/:id", isAuthenticated, async (req, res) => {
    const section = await storage.updateSection(req.params.id, req.body);
    if (!section) {
      return res.status(404).json({ error: "Section not found" });
    }
    res.json(section);
  });

  app.delete("/api/sections/:id", isAuthenticated, async (req, res) => {
    const deleted = await storage.deleteSection(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Section not found" });
    }
    res.json({ success: true });
  });

  return httpServer;
}
