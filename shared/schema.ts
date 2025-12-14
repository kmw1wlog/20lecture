import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - supports both Replit Auth and traditional auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  username: varchar("username").unique(),
  passwordHash: varchar("password_hash"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  tokenBalance: integer("token_balance").notNull().default(0),
  isCreator: boolean("is_creator").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  creatorId: varchar("creator_id").notNull(),
  creatorName: text("creator_name").notNull(),
  creatorAvatarUrl: text("creator_avatar_url"),
  category: text("category").notNull(),
  totalVideos: integer("total_videos").notNull().default(0),
  minTokenPrice: integer("min_token_price").notNull().default(1),
  maxTokenPrice: integer("max_token_price").notNull().default(5),
  featured: boolean("featured").notNull().default(false),
  prerequisites: text("prerequisites").array(),
  learningOutcomes: text("learning_outcomes").array(),
});

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url"),
  duration: integer("duration").notNull(),
  orderIndex: integer("order_index").notNull(),
  tokenPrice: integer("token_price").notNull().default(1),
  isPreview: boolean("is_preview").notNull().default(false),
});

export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  videoId: varchar("video_id").notNull(),
  courseId: varchar("course_id").notNull(),
  tokensPaid: integer("tokens_paid").notNull(),
  purchasedAt: timestamp("purchased_at").notNull().defaultNow(),
});

export const tokenTransactions = pgTable("token_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  amount: integer("amount").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const subtitles = pgTable("subtitles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull(),
  startTime: integer("start_time").notNull(),
  endTime: integer("end_time").notNull(),
  text: text("text").notNull(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull(),
  userId: varchar("user_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const courseEmbeddings = pgTable("course_embeddings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().unique(),
  embeddingVector: text("embedding_vector").notNull(),
  prerequisitesVector: text("prerequisites_vector"),
  outcomesVector: text("outcomes_vector"),
  sourceText: text("source_text").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  learnedTopics: text("learned_topics").array(),
  excludedTopics: text("excluded_topics").array(),
  learningGoals: text("learning_goals").array(),
  learnedVector: text("learned_vector"),
  excludedVector: text("excluded_vector"),
  goalsVector: text("goals_vector"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
});

export const sections = pgTable("sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull(),
  videoId: varchar("video_id"),
  assetUrl: text("asset_url"),
  duration: integer("duration"),
  tokenPrice: integer("token_price").default(1),
  isPreview: boolean("is_preview").default(false),
});

// Schema for upserting user (Replit Auth)
export type UpsertUser = typeof users.$inferInsert;

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  isCreator: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  purchasedAt: true,
});

export const insertTokenTransactionSchema = createInsertSchema(tokenTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertSubtitleSchema = createInsertSchema(subtitles).omit({
  id: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertCourseEmbeddingSchema = createInsertSchema(courseEmbeddings).omit({
  id: true,
  updatedAt: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  updatedAt: true,
});

export const insertChapterSchema = createInsertSchema(chapters).omit({
  id: true,
});

export const insertSectionSchema = createInsertSchema(sections).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;

export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;

export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type Purchase = typeof purchases.$inferSelect;

export type InsertTokenTransaction = z.infer<typeof insertTokenTransactionSchema>;
export type TokenTransaction = typeof tokenTransactions.$inferSelect;

export type InsertSubtitle = z.infer<typeof insertSubtitleSchema>;
export type Subtitle = typeof subtitles.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertCourseEmbedding = z.infer<typeof insertCourseEmbeddingSchema>;
export type CourseEmbedding = typeof courseEmbeddings.$inferSelect;

export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;

export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type Chapter = typeof chapters.$inferSelect;

export type InsertSection = z.infer<typeof insertSectionSchema>;
export type Section = typeof sections.$inferSelect;

export const tokenPackages = [
  { id: "basic", name: "스타터", tokens: 10, price: 1000, bonus: 0 },
  { id: "standard", name: "스탠다드", tokens: 50, price: 4500, bonus: 5 },
  { id: "premium", name: "프리미엄", tokens: 100, price: 8000, bonus: 15 },
  { id: "ultimate", name: "얼티밋", tokens: 200, price: 15000, bonus: 40 },
] as const;

export type TokenPackage = typeof tokenPackages[number];

export const categories = [
  { id: "stock-trading", name: "주식단타", icon: "TrendingUp" },
  { id: "crypto", name: "코인/가상화폐", icon: "Bitcoin" },
  { id: "startup", name: "스타트업창업", icon: "Rocket" },
  { id: "side-hustle", name: "부업/N잡", icon: "Briefcase" },
  { id: "shorts-youtube", name: "쇼츠/유튜브", icon: "Video" },
  { id: "ecommerce", name: "쿠팡/스마트스토어", icon: "ShoppingCart" },
  { id: "investment", name: "재테크/투자", icon: "PiggyBank" },
  { id: "coding", name: "코딩/개발", icon: "Code" },
] as const;

export type Category = typeof categories[number];

// 게시판 (커뮤니티 게시글)
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull(),
  authorName: varchar("author_name").notNull(),
  authorAvatar: varchar("author_avatar"),
  type: text("type").notNull(), // 'blog', 'brag', 'question', 'insight'
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category"),
  likes: integer("likes").notNull().default(0),
  views: integer("views").notNull().default(0),
  commentCount: integer("comment_count").notNull().default(0),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// 게시글 댓글
export const postComments = pgTable("post_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull(),
  authorId: varchar("author_id").notNull(),
  authorName: varchar("author_name").notNull(),
  authorAvatar: varchar("author_avatar"),
  content: text("content").notNull(),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// 팀 모집
export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leaderId: varchar("leader_id").notNull(),
  leaderName: varchar("leader_name").notNull(),
  leaderAvatar: varchar("leader_avatar"),
  title: text("title").notNull(), // "같이 OO스타트업 해볼 사람?"
  description: text("description").notNull(),
  category: text("category").notNull(),
  maxMembers: integer("max_members").notNull().default(5),
  currentMembers: integer("current_members").notNull().default(1),
  skills: text("skills").array(),
  status: text("status").notNull().default("recruiting"), // 'recruiting', 'full', 'closed'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// 팀 멤버
export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamId: varchar("team_id").notNull(),
  userId: varchar("user_id").notNull(),
  userName: varchar("user_name").notNull(),
  userAvatar: varchar("user_avatar"),
  role: text("role").notNull().default("member"), // 'leader', 'member'
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

// 팀 가입 신청
export const teamApplications = pgTable("team_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamId: varchar("team_id").notNull(),
  applicantId: varchar("applicant_id").notNull(),
  applicantName: varchar("applicant_name").notNull(),
  applicantAvatar: varchar("applicant_avatar"),
  message: text("message"),
  status: text("status").notNull().default("pending"), // 'pending', 'accepted', 'rejected'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// 사용자 프로필 확장 (링크드인 스타일)
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  bio: text("bio"),
  headline: text("headline"), // "예비 스타트업 창업가" 등
  interests: text("interests").array(), // 관심 분야
  skills: text("skills").array(), // 보유 스킬
  goals: text("goals").array(), // 목표
  achievements: text("achievements").array(), // 성과/자랑
  portfolioUrl: text("portfolio_url"),
  instagramUrl: text("instagram_url"),
  youtubeUrl: text("youtube_url"),
  progressLevel: integer("progress_level").notNull().default(1), // 1-10 성장 단계
  totalLectures: integer("total_lectures").notNull().default(0),
  joinedTeams: integer("joined_teams").notNull().default(0),
  postsWritten: integer("posts_written").notNull().default(0),
});

// 좋아요 (게시글, 댓글 등)
export const likes = pgTable("likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  targetType: text("target_type").notNull(), // 'post', 'comment', 'team'
  targetId: varchar("target_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  likes: true,
  views: true,
  commentCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPostCommentSchema = createInsertSchema(postComments).omit({
  id: true,
  likes: true,
  createdAt: true,
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  currentMembers: true,
  status: true,
  createdAt: true,
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  joinedAt: true,
});

export const insertTeamApplicationSchema = createInsertSchema(teamApplications).omit({
  id: true,
  status: true,
  createdAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  progressLevel: true,
  totalLectures: true,
  joinedTeams: true,
  postsWritten: true,
});

export const insertLikeSchema = createInsertSchema(likes).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;
export type PostComment = typeof postComments.$inferSelect;

export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Team = typeof teams.$inferSelect;

export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;

export type InsertTeamApplication = z.infer<typeof insertTeamApplicationSchema>;
export type TeamApplication = typeof teamApplications.$inferSelect;

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

export type InsertLike = z.infer<typeof insertLikeSchema>;
export type Like = typeof likes.$inferSelect;
