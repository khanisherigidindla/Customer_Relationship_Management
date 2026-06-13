# CRM Admin Panel Setup Guide

## Admin Credentials

The admin panel is now fully integrated with your CRM system. Here are the default admin credentials:

### Admin Login Details
- **Email**: `admin12@gmail.com`
- **Password**: `admin@123`

⚠️ **IMPORTANT**: These credentials are stored securely in your `.env.local` file and MongoDB database.

## Features

### 1. Admin Dashboard
Access the admin dashboard at `/admin/dashboard` after logging in with admin credentials.

**Dashboard Shows:**
- Total users count and active users
- User role distribution (Admin, Manager, Sales Executives)
- Total leads and customers overview
- Tasks completion status
- Recent system activities
- Key performance metrics

### 2. User Management
Access user management at `/admin/users`

**Capabilities:**
- View all users with filtering and search
- Filter by role (Admin, Manager, Sales Executive)
- Search users by name or email
- Deactivate user accounts (soft delete)
- Reactivate deactivated users
- View user join dates and status
- Pagination support (10 users per page)

### 3. Notification System
Access notifications at `/admin/notifications`

**Features:**
- Send broadcast notifications to all users
- Target notifications to specific roles
- View recipient counts before sending
- Professional notification templates
- Activity logging for all notifications

### 4. Reports & Analytics
Comprehensive admin reports including:
- User performance metrics
- Sales pipeline analysis
- Customer summary
- Lead status breakdown
- Task completion rates

### 5. Activity Logs
Monitor all system activities:
- User login/logout events
- User creation and modifications
- Notification broadcasts
- Data changes
- Admin actions

## How to Use

### Logging In as Admin

1. Go to the login page (`/login`)
2. Enter admin credentials:
   - Email: `admin12@gmail.com`
   - Password: `admin@123`
3. You'll be automatically redirected to `/admin/dashboard`

### Managing Users

1. Navigate to **Users** from the admin menu
2. Use search to find specific users
3. Filter by role using the dropdown
4. Click the actions menu (⋮) for user options:
   - **Deactivate**: Prevent user from logging in
   - **Reactivate**: Restore access to deactivated users

### Sending Notifications

1. Go to **Notifications** in the admin menu
2. Enter notification title and message
3. Choose recipients:
   - All Active Users
   - Managers Only
   - Sales Executives Only
4. Click "Send Notification"

### Monitoring Activities

1. Visit **Activity Logs** to see system events
2. Filter activities by type
3. Check who performed what actions and when

## Technical Details

### Backend Routes

All admin routes are protected and require admin authentication:

```
GET  /api/admin/dashboard         - Get dashboard statistics
GET  /api/admin/users             - Get all users with pagination
PUT  /api/admin/users/:id         - Update user
DELETE /api/admin/users/:id       - Deactivate user
POST /api/admin/users/:id/reactivate - Reactivate user
GET  /api/admin/activity-logs     - Get activity logs
POST /api/admin/notifications/broadcast - Send broadcast notification
GET  /api/admin/reports           - Get analytics reports
```

### Environment Variables

Admin credentials are stored in `.env.local`:

```env
ADMIN_EMAIL=admin12@gmail.com
ADMIN_PASSWORD=admin@123
```

### Admin Role Detection

The system automatically:
- Creates an admin user account if it doesn't exist
- Validates admin credentials at login
- Routes admin users to admin dashboard
- Redirects regular users to regular dashboard
- Enforces role-based access control

## Responsive Design

The entire admin panel is fully responsive:

### Mobile Features
- ✅ Collapsible sidebar navigation
- ✅ Touch-friendly buttons and dropdowns
- ✅ Responsive tables with scroll
- ✅ Mobile-optimized forms
- ✅ Centered content on all screen sizes
- ✅ Hamburger menu for navigation

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## Security

### Best Practices Implemented

1. **Token-Based Authentication**
   - JWT tokens for secure API calls
   - Refresh token mechanism
   - Token storage in localStorage

2. **Role-Based Access Control**
   - Only admin role can access admin routes
   - Backend validation on all admin endpoints
   - Activity logging for all admin actions

3. **Soft Deletes**
   - Users are deactivated, not permanently deleted
   - Audit trail maintained
   - Can be reactivated anytime

4. **Credential Protection**
   - Admin credentials stored securely in .env
   - Passwords hashed in database (bcrypt)
   - Environment-specific configuration

## Professional Design

The admin panel features:
- 🎨 Modern gradient backgrounds
- 🌙 Dark mode support
- 📊 Data visualization cards
- 💫 Smooth animations and transitions
- 🎯 Clear visual hierarchy
- 📱 Mobile-first responsive design

## Creating New Admin Users

To create additional admin users in the database:

```javascript
// Use MongoDB directly or your DB tool
db.users.insertOne({
  name: "New Admin",
  email: "newadmin@company.com",
  password: "hashed_password_here",  // Use bcrypt to hash
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## Troubleshooting

### Issue: Cannot access admin dashboard
**Solution**: Verify you're logged in with `admin12@gmail.com`

### Issue: User management not showing users
**Solution**: 
- Check database connection
- Ensure users exist in MongoDB
- Clear browser cache and refresh

### Issue: Notifications not sending
**Solution**:
- Verify user email addresses in database
- Check backend API is running
- Review console for errors

### Issue: Admin role not detected
**Solution**:
- Re-login with admin credentials
- Check token validity in localStorage
- Verify admin user exists in database

## Next Steps

1. ✅ Change default admin password in production
2. ✅ Set up email notifications
3. ✅ Configure audit logging
4. ✅ Create backup admin accounts
5. ✅ Set up role-based permissions system
6. ✅ Implement two-factor authentication

## Support

For issues or feature requests, refer to the main project documentation or check the API server logs.

---

**Last Updated**: 2026-06-03
**Version**: 1.0.0
