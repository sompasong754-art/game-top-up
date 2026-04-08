# Game Top-Up Platform Setup

## Admin Account Setup

To access the admin dashboard, you need to create an admin user in Supabase:

1. Go to your Supabase project dashboard
2. Navigate to Authentication > Users
3. Click "Add user" and create a new user with email/password
4. After creating the user, click on the user to edit
5. In the "User Metadata" section, add:
   ```json
   {
     "role": "admin"
   }
   ```
6. Save the changes

Now you can log in to the admin dashboard using that email and password.

## Features

### Customer Features
- Browse games by category
- Select game packages with different pricing tiers
- Enter Player ID for top-up
- Simulated PromptPay QR code payment
- Payment confirmation

### Admin Features
- View all orders in a dashboard
- Filter orders by status (pending, paid, completed, cancelled)
- Mark paid orders as completed
- Cancel orders if needed
- Real-time order statistics

## Database Schema

The platform uses these Supabase tables:
- `games` - Store available games
- `game_packages` - Store pricing packages for each game
- `orders` - Store all customer orders

Sample data for 6 popular games has been pre-loaded into the database.
