import { sql } from 'drizzle-orm'
import {
    boolean, date, index, numeric, pgEnum, pgTable,
    text, timestamp, uniqueIndex, uuid, varchar,primaryKey
} from 'drizzle-orm/pg-core'

// Enums (status values are assumptions, adjust to your workflow)
export const userRoleEnum = pgEnum('user_role', ['customer', 'admin', 'biker'])
export const availabilityEnum = pgEnum('availability_status', ['available', 'busy', 'offline'])
export const orderStatusEnum = pgEnum('order_status', [
    'pending', 'assigned', 'picked_up', 'delivered', 'cancelled',
])
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'paid', 'rejected'])

const timestamptz = (name: string) => timestamp(name, { withTimezone: true })

export const users = pgTable('users', {
    userId: uuid('user_id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    phoneNumber: varchar('phone_number', { length: 20 }).notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: userRoleEnum('role').notNull().default('customer'),
    createdAt: timestamptz('created_at').notNull().defaultNow(),
})

export const systemAdmins = pgTable('system_admins', {
    adminId: uuid('admin_id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().unique()
        .references(() => users.userId, { onDelete: 'cascade' }),
    fullname: varchar('fullname', { length: 150 }).notNull(),
    photo: text('photo'),
})

export const customers = pgTable('customers', {
    customerId: uuid('customer_id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().unique()
        .references(() => users.userId, { onDelete: 'cascade' }),
    fullname: varchar('fullname', { length: 150 }).notNull(),
    profilePhoto: text('profile_photo'),
})

export const bikers = pgTable('bikers', {
    bikerId: uuid('biker_id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().unique()
        .references(() => users.userId, { onDelete: 'cascade' }),
    fullname: varchar('fullname', { length: 150 }).notNull(),
    birthdate: date('birthdate').notNull(),
    address: text('address').notNull(),
    parentInfo: text('parent_info'),
    profilePhoto: text('profile_photo'),
    mustChangePassword: boolean('must_change_password').notNull().default(true),
    availabilityStatus: availabilityEnum('availability_status').notNull().default('offline'),
    isActive: boolean('is_active').notNull().default(true),
})

export const userSessions = pgTable('user_sessions', {
    sessionId: uuid('session_id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull()
        .references(() => users.userId, { onDelete: 'cascade' }),
    refreshTokenHash: text('refresh_token_hash').notNull().unique(),
    deviceName: varchar('device_name', { length: 150 }),
    ipAddress: varchar('ip_address', { length: 45 }),
    expiresAt: timestamptz('expires_at').notNull(),
    lastUsedAt: timestamptz('last_used_at').notNull().defaultNow(),
    revokedAt: timestamptz('revoked_at'),
    revokedReason: varchar('revoked_reason', { length: 20 }),
}, (t) => [
    index('user_sessions_user_id_idx').on(t.userId),
])

export const pricingSettings = pgTable('pricing_settings', {
    settingId: uuid('setting_id').primaryKey().defaultRandom(),
    adminId: uuid('admin_id').notNull()
        .references(() => systemAdmins.adminId),
    pricePerKm: numeric('price_per_km', { precision: 10, scale: 2 }).notNull(),
    isActive: boolean('is_active').notNull().default(false),
    pricePerKg: numeric('price_per_kg', { precision: 10, scale: 2 }).notNull().default('0'),
    updatedAt: timestamptz('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
    // only one pricing setting can be active at a time
    uniqueIndex('one_active_pricing_idx').on(t.isActive).where(sql`${t.isActive} = true`),
])

export const orders = pgTable('orders', {
    orderId: uuid('order_id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id').notNull()
        .references(() => customers.customerId),
    // null until an admin assigns the order
    bikerId: uuid('biker_id').references(() => bikers.bikerId),
    adminId: uuid('admin_id').references(() => systemAdmins.adminId),
    recipientFullname: varchar('recipient_fullname', { length: 150 }).notNull(),
    contactPhone: varchar('contact_phone', { length: 20 }).notNull(),
    pickupAddress: text('pickup_address').notNull(),
    dropoffAddress: text('dropoff_address').notNull(),
    itemDescription: text('item_description').notNull(),
    weightKg: numeric('weight_kg', { precision: 6, scale: 2 }),
    // not in the diagram: needed to calculate the fee
    distanceKm: numeric('distance_km', { precision: 8, scale: 2 }),
    // stored so later price changes don't alter old orders
    deliveryFee: numeric('delivery_fee', { precision: 10, scale: 2 }),
    orderStatus: orderStatusEnum('order_status').notNull().default('pending'),
    isVerified: boolean('is_verified').notNull().default(false),
    acceptedAt: timestamptz('accepted_at'),
    deliveredAt: timestamptz('delivered_at'),
    createdAt: timestamptz('created_at').notNull().defaultNow(),
}, (t) => [
    index('orders_customer_id_idx').on(t.customerId),
    index('orders_biker_id_idx').on(t.bikerId),
])

export const payments = pgTable('payments', {
    paymentId: uuid('payment_id').primaryKey().defaultRandom(),
    // unique makes this one-to-one with orders
    orderId: uuid('order_id').notNull().unique()
        .references(() => orders.orderId),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    receiptUrl: text('receipt_url'),
    paymentStatus: paymentStatusEnum('payment_status').notNull().default('pending'),
    paidAt: timestamptz('paid_at'),
})

export const passwordResets = pgTable('password_resets', {
    resetId: uuid('reset_id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.userId, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamptz('expires_at').notNull(),
    usedAt: timestamptz('used_at'),
})

export const notificationReads = pgTable("notification_reads", {
    userId: uuid("user_id").notNull().references(() => users.userId, { onDelete: "cascade" }),
    alertId: varchar("alert_id", { length: 60 }).notNull(),
}, (t) => [primaryKey({ columns: [t.userId, t.alertId] })]);