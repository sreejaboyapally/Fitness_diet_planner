# Software Requirements Specification (SRS)
## Fitness Diet Planner

### 1. Introduction
The Fitness Diet Planner is a web-based application designed to help users manage their diet based on their fitness goals. It allows users to calculate daily calorie needs, track food intake, and generate diet plans.

### 2. Functional Requirements
#### 2.1 User Authentication
- **Registration**: Users must be able to create an account using email and password.
- **Login**: Users must be able to authenticate using their credentials.
- **Authentication**: The system shall use JWT (JSON Web Tokens) for secure session management.

#### 2.2 User Profile
- Users can input personal details: Age, Gender, Height, Weight, Activity Level.
- The system shall calculate BMR (Basal Metabolic Rate) and TDEE (Total Daily Energy Expenditure).

#### 2.3 Diet Planning
- **Create Plan**: Users can create a new diet plan.
- **Add Food**: Users can add food items to their plan with calorie and macronutrient details.
- **View Plan**: Users can view their daily diet plan.
- **Update/Delete**: Users can modify or remove items from their plan.

### 3. Non-Functional Requirements
- **Performance**: The application should load the dashboard within 2 seconds.
- **Security**: Passwords must be hashed (bcrypt) before storage. API endpoints must be protected.
- **Scalability**: The architecture should support future addition of features like payment gateways.
- **Usability**: The UI should be responsive and intuitive.

### 4. System Interface
- **Frontend**: React.js with Vite.
- **Backend**: Node.js with Express.
- **Database**: MongoDB.
