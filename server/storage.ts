import { 
  type User, 
  type UpsertUser,
  type Course, 
  type InsertCourse,
  type Video,
  type InsertVideo,
  type Purchase,
  type InsertPurchase,
  type TokenTransaction,
  type InsertTokenTransaction,
  type Subtitle,
  type InsertSubtitle,
  type Review,
  type InsertReview,
  type CourseEmbedding,
  type InsertCourseEmbedding,
  type UserPreferences,
  type InsertUserPreferences,
  type Chapter,
  type InsertChapter,
  type Section,
  type InsertSection,
  users,
  courses,
  videos,
  purchases,
  tokenTransactions,
  subtitles,
  reviews,
  courseEmbeddings,
  userPreferences,
  chapters,
  sections,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, ilike, or, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export type AtomicPurchaseResult = 
  | { success: true; purchase: Purchase; transaction: TokenTransaction }
  | { success: false; error: string; required?: number; available?: number };

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUserWithCredentials(email: string, username: string, password: string): Promise<User>;
  verifyPassword(username: string, password: string): Promise<User | null>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserTokenBalance(id: string, amount: number): Promise<User | undefined>;
  updateUserCreatorStatus(id: string, isCreator: boolean): Promise<User | undefined>;
  updateUserProfile(id: string, profile: { firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User | undefined>;
  
  getCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  getCoursesByCreator(creatorId: string): Promise<Course[]>;
  getFeaturedCourses(): Promise<Course[]>;
  getCoursesByCategory(category: string): Promise<Course[]>;
  searchCourses(query: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  getVideos(courseId: string): Promise<Video[]>;
  getVideo(id: string): Promise<Video | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;
  updateVideo(id: string, video: Partial<Video>): Promise<Video | undefined>;
  
  getPurchases(userId: string): Promise<Purchase[]>;
  getPurchaseByUserAndVideo(userId: string, videoId: string): Promise<Purchase | undefined>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  atomicPurchaseVideo(userId: string, videoId: string): Promise<AtomicPurchaseResult>;
  
  getTokenTransactions(userId: string): Promise<TokenTransaction[]>;
  createTokenTransaction(transaction: InsertTokenTransaction): Promise<TokenTransaction>;
  
  getSubtitles(videoId: string): Promise<Subtitle[]>;
  createSubtitle(subtitle: InsertSubtitle): Promise<Subtitle>;
  updateSubtitle(id: string, subtitle: Partial<Subtitle>): Promise<Subtitle | undefined>;
  deleteSubtitle(id: string): Promise<boolean>;
  
  getReviewsByCourse(courseId: string): Promise<Review[]>;
  getReviewsWithUsersByCourse(courseId: string): Promise<Array<Review & { user?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } }>>;
  getReviewByUserAndCourse(userId: string, courseId: string): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  updateReview(id: string, review: Partial<Review>): Promise<Review | undefined>;
  deleteReview(id: string): Promise<boolean>;
  getCourseAverageRating(courseId: string): Promise<{ avg: number; count: number }>;
  
  getRecommendedCourses(userId: string, limit?: number): Promise<Course[]>;
  getPopularCourses(limit?: number): Promise<Array<Course & { avgRating: number; reviewCount: number }>>;
  
  getCourseEmbedding(courseId: string): Promise<CourseEmbedding | undefined>;
  getAllCourseEmbeddings(): Promise<CourseEmbedding[]>;
  upsertCourseEmbedding(embedding: InsertCourseEmbedding): Promise<CourseEmbedding>;
  
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences>;
  
  getChapters(courseId: string): Promise<Chapter[]>;
  getChapter(id: string): Promise<Chapter | undefined>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  updateChapter(id: string, chapter: Partial<Chapter>): Promise<Chapter | undefined>;
  deleteChapter(id: string): Promise<boolean>;
  getSections(chapterId: string): Promise<Section[]>;
  getSection(id: string): Promise<Section | undefined>;
  createSection(section: InsertSection): Promise<Section>;
  updateSection(id: string, section: Partial<Section>): Promise<Section | undefined>;
  deleteSection(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUserWithCredentials(email: string, username: string, password: string): Promise<User> {
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    const [user] = await db.insert(users).values({
      email,
      username,
      passwordHash,
      firstName: username,
      lastName: null,
      tokenBalance: 0,
      isCreator: false,
    }).returning();
    
    return user;
  }

  async verifyPassword(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user || !user.passwordHash) {
      return null;
    }
    
    const isValid = await bcrypt.compare(password, user.passwordHash);
    return isValid ? user : null;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserTokenBalance(id: string, amount: number): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;
    const newBalance = user.tokenBalance + amount;
    if (newBalance < 0) return undefined;
    
    const [updated] = await db
      .update(users)
      .set({ tokenBalance: newBalance, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async updateUserCreatorStatus(id: string, isCreator: boolean): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ isCreator, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async updateUserProfile(id: string, profile: { firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async getCourses(): Promise<Course[]> {
    return await db.select().from(courses);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async getCoursesByCreator(creatorId: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.creatorId, creatorId));
  }

  async getFeaturedCourses(): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.featured, true));
  }

  async getCoursesByCategory(category: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.category, category));
  }

  async searchCourses(query: string): Promise<Course[]> {
    const searchTerm = `%${query}%`;
    return await db.select().from(courses).where(
      or(
        ilike(courses.title, searchTerm),
        ilike(courses.description, searchTerm),
        ilike(courses.creatorName, searchTerm)
      )
    );
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [created] = await db.insert(courses).values(course).returning();
    return created;
  }

  async getVideos(courseId: string): Promise<Video[]> {
    return await db
      .select()
      .from(videos)
      .where(eq(videos.courseId, courseId))
      .orderBy(videos.orderIndex);
  }

  async getVideo(id: string): Promise<Video | undefined> {
    const [video] = await db.select().from(videos).where(eq(videos.id, id));
    return video;
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const [created] = await db.insert(videos).values(video).returning();
    return created;
  }

  async updateVideo(id: string, update: Partial<Video>): Promise<Video | undefined> {
    const [updated] = await db
      .update(videos)
      .set(update)
      .where(eq(videos.id, id))
      .returning();
    return updated;
  }

  async getPurchases(userId: string): Promise<Purchase[]> {
    return await db.select().from(purchases).where(eq(purchases.userId, userId));
  }

  async getPurchaseByUserAndVideo(userId: string, videoId: string): Promise<Purchase | undefined> {
    const [purchase] = await db
      .select()
      .from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.videoId, videoId)));
    return purchase;
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [created] = await db.insert(purchases).values(purchase).returning();
    return created;
  }

  async atomicPurchaseVideo(userId: string, videoId: string): Promise<AtomicPurchaseResult> {
    const video = await this.getVideo(videoId);
    if (!video) {
      return { success: false, error: "Video not found" };
    }
    
    const course = await this.getCourse(video.courseId);
    if (!course) {
      return { success: false, error: "Course not found" };
    }
    
    const user = await this.getUser(userId);
    if (!user) {
      return { success: false, error: "User not found" };
    }
    
    const existing = await this.getPurchaseByUserAndVideo(userId, videoId);
    if (existing) {
      return { success: false, error: "Already purchased" };
    }
    
    const tokensPaid = video.tokenPrice;
    
    if (user.tokenBalance < tokensPaid) {
      return { success: false, error: "Insufficient tokens", required: tokensPaid, available: user.tokenBalance };
    }
    
    const [purchase] = await db.insert(purchases).values({
      userId,
      videoId,
      courseId: video.courseId,
      tokensPaid,
    }).returning();
    
    await db.update(users)
      .set({ tokenBalance: user.tokenBalance - tokensPaid, updatedAt: new Date() })
      .where(eq(users.id, userId));
    
    const [transaction] = await db.insert(tokenTransactions).values({
      userId,
      amount: -tokensPaid,
      type: "spend",
      description: `"${video.title}" 영상 구매`,
    }).returning();
    
    return { success: true, purchase, transaction };
  }

  async getTokenTransactions(userId: string): Promise<TokenTransaction[]> {
    return await db
      .select()
      .from(tokenTransactions)
      .where(eq(tokenTransactions.userId, userId))
      .orderBy(desc(tokenTransactions.createdAt));
  }

  async createTokenTransaction(transaction: InsertTokenTransaction): Promise<TokenTransaction> {
    const [created] = await db.insert(tokenTransactions).values(transaction).returning();
    return created;
  }

  async getSubtitles(videoId: string): Promise<Subtitle[]> {
    return await db
      .select()
      .from(subtitles)
      .where(eq(subtitles.videoId, videoId))
      .orderBy(subtitles.startTime);
  }

  async createSubtitle(subtitle: InsertSubtitle): Promise<Subtitle> {
    const [created] = await db.insert(subtitles).values(subtitle).returning();
    return created;
  }

  async updateSubtitle(id: string, update: Partial<Subtitle>): Promise<Subtitle | undefined> {
    const [updated] = await db
      .update(subtitles)
      .set(update)
      .where(eq(subtitles.id, id))
      .returning();
    return updated;
  }

  async deleteSubtitle(id: string): Promise<boolean> {
    const result = await db.delete(subtitles).where(eq(subtitles.id, id));
    return true;
  }

  async getReviewsByCourse(courseId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.courseId, courseId))
      .orderBy(desc(reviews.createdAt));
  }

  async getReviewByUserAndCourse(userId: string, courseId: string): Promise<Review | undefined> {
    const [review] = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.courseId, courseId)));
    return review;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [created] = await db.insert(reviews).values(review).returning();
    return created;
  }

  async updateReview(id: string, update: Partial<Review>): Promise<Review | undefined> {
    const [updated] = await db
      .update(reviews)
      .set(update)
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  }

  async deleteReview(id: string): Promise<boolean> {
    await db.delete(reviews).where(eq(reviews.id, id));
    return true;
  }

  async getCourseAverageRating(courseId: string): Promise<{ avg: number; count: number }> {
    const result = await db
      .select({
        avg: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(reviews)
      .where(eq(reviews.courseId, courseId));
    return result[0] || { avg: 0, count: 0 };
  }

  async getReviewsWithUsersByCourse(courseId: string): Promise<Array<Review & { user?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } }>> {
    const result = await db
      .select({
        review: reviews,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.courseId, courseId))
      .orderBy(desc(reviews.createdAt));
    
    return result.map((row) => ({
      ...row.review,
      user: row.user || undefined,
    }));
  }

  async getRecommendedCourses(userId: string, limit: number = 10): Promise<Course[]> {
    const userPurchases = await this.getPurchases(userId);
    
    if (userPurchases.length === 0) {
      const popularCourses = await db
        .select({
          course: courses,
          avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
          reviewCount: sql<number>`COUNT(${reviews.id})::int`,
        })
        .from(courses)
        .leftJoin(reviews, eq(courses.id, reviews.courseId))
        .groupBy(courses.id)
        .orderBy(desc(sql`COALESCE(AVG(${reviews.rating}), 0)`), desc(sql`COUNT(${reviews.id})`))
        .limit(limit);
      
      return popularCourses.map((r) => r.course);
    }

    const purchasedCourseIds = [...new Set(userPurchases.map((p) => p.courseId))];
    
    const purchasedCourses = await Promise.all(
      purchasedCourseIds.map((id) => this.getCourse(id))
    );
    const purchasedCategories = [...new Set(purchasedCourses.filter(Boolean).map((c) => c!.category))];
    const purchasedCreatorIds = [...new Set(purchasedCourses.filter(Boolean).map((c) => c!.creatorId))];

    const categoryRecommendations = await db
      .select({
        course: courses,
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        reviewCount: sql<number>`COUNT(${reviews.id})::int`,
      })
      .from(courses)
      .leftJoin(reviews, eq(courses.id, reviews.courseId))
      .where(
        and(
          sql`${courses.category} = ANY(${purchasedCategories})`,
          sql`${courses.id} != ALL(${purchasedCourseIds})`
        )
      )
      .groupBy(courses.id)
      .orderBy(desc(sql`COALESCE(AVG(${reviews.rating}), 0)`))
      .limit(Math.ceil(limit / 2));

    const creatorRecommendations = await db
      .select({
        course: courses,
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        reviewCount: sql<number>`COUNT(${reviews.id})::int`,
      })
      .from(courses)
      .leftJoin(reviews, eq(courses.id, reviews.courseId))
      .where(
        and(
          sql`${courses.creatorId} = ANY(${purchasedCreatorIds})`,
          sql`${courses.id} != ALL(${purchasedCourseIds})`
        )
      )
      .groupBy(courses.id)
      .orderBy(desc(sql`COALESCE(AVG(${reviews.rating}), 0)`))
      .limit(Math.ceil(limit / 2));

    const recommendedMap = new Map<string, Course>();
    
    for (const r of categoryRecommendations) {
      recommendedMap.set(r.course.id, r.course);
    }
    for (const r of creatorRecommendations) {
      recommendedMap.set(r.course.id, r.course);
    }

    const recommendations = Array.from(recommendedMap.values()).slice(0, limit);

    if (recommendations.length < limit) {
      const existingIds = [...purchasedCourseIds, ...recommendations.map((c) => c.id)];
      const additionalCourses = await db
        .select({
          course: courses,
          avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        })
        .from(courses)
        .leftJoin(reviews, eq(courses.id, reviews.courseId))
        .where(sql`${courses.id} != ALL(${existingIds})`)
        .groupBy(courses.id)
        .orderBy(desc(sql`COALESCE(AVG(${reviews.rating}), 0)`))
        .limit(limit - recommendations.length);
      
      for (const r of additionalCourses) {
        recommendations.push(r.course);
      }
    }

    return recommendations;
  }

  async getPopularCourses(limit: number = 10): Promise<Array<Course & { avgRating: number; reviewCount: number }>> {
    const result = await db
      .select({
        course: courses,
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        reviewCount: sql<number>`COUNT(${reviews.id})::int`,
      })
      .from(courses)
      .leftJoin(reviews, eq(courses.id, reviews.courseId))
      .groupBy(courses.id)
      .orderBy(desc(sql`COUNT(${reviews.id})`), desc(sql`COALESCE(AVG(${reviews.rating}), 0)`))
      .limit(limit);
    
    return result.map((r) => ({
      ...r.course,
      avgRating: parseFloat(String(r.avgRating)),
      reviewCount: r.reviewCount,
    }));
  }

  async getCourseEmbedding(courseId: string): Promise<CourseEmbedding | undefined> {
    const [embedding] = await db
      .select()
      .from(courseEmbeddings)
      .where(eq(courseEmbeddings.courseId, courseId));
    return embedding;
  }

  async getAllCourseEmbeddings(): Promise<CourseEmbedding[]> {
    return await db.select().from(courseEmbeddings);
  }

  async upsertCourseEmbedding(embedding: InsertCourseEmbedding): Promise<CourseEmbedding> {
    const [result] = await db
      .insert(courseEmbeddings)
      .values(embedding)
      .onConflictDoUpdate({
        target: courseEmbeddings.courseId,
        set: {
          embeddingVector: embedding.embeddingVector,
          prerequisitesVector: embedding.prerequisitesVector,
          outcomesVector: embedding.outcomesVector,
          sourceText: embedding.sourceText,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [prefs] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async upsertUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences> {
    const [result] = await db
      .insert(userPreferences)
      .values(prefs)
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: {
          learnedTopics: prefs.learnedTopics,
          excludedTopics: prefs.excludedTopics,
          learningGoals: prefs.learningGoals,
          learnedVector: prefs.learnedVector,
          excludedVector: prefs.excludedVector,
          goalsVector: prefs.goalsVector,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getChapters(courseId: string): Promise<Chapter[]> {
    return await db.select().from(chapters).where(eq(chapters.courseId, courseId)).orderBy(chapters.orderIndex);
  }

  async getChapter(id: string): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter;
  }

  async createChapter(chapter: InsertChapter): Promise<Chapter> {
    const [created] = await db.insert(chapters).values(chapter).returning();
    return created;
  }

  async updateChapter(id: string, update: Partial<Chapter>): Promise<Chapter | undefined> {
    const [updated] = await db.update(chapters).set(update).where(eq(chapters.id, id)).returning();
    return updated;
  }

  async deleteChapter(id: string): Promise<boolean> {
    await db.delete(sections).where(eq(sections.chapterId, id));
    await db.delete(chapters).where(eq(chapters.id, id));
    return true;
  }

  async getSections(chapterId: string): Promise<Section[]> {
    return await db.select().from(sections).where(eq(sections.chapterId, chapterId)).orderBy(sections.orderIndex);
  }

  async getSection(id: string): Promise<Section | undefined> {
    const [section] = await db.select().from(sections).where(eq(sections.id, id));
    return section;
  }

  async createSection(section: InsertSection): Promise<Section> {
    const [created] = await db.insert(sections).values(section).returning();
    return created;
  }

  async updateSection(id: string, update: Partial<Section>): Promise<Section | undefined> {
    const [updated] = await db.update(sections).set(update).where(eq(sections.id, id)).returning();
    return updated;
  }

  async deleteSection(id: string): Promise<boolean> {
    await db.delete(sections).where(eq(sections.id, id));
    return true;
  }
}

export const storage = new DatabaseStorage();
