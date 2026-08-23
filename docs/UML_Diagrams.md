# UML Diagrams

## 1. Use Case Diagram
```mermaid
usecaseDiagram
    actor User
    usecase "Register" as UC1
    usecase "Login" as UC2
    usecase "Calculate BMR/TDEE" as UC3
    usecase "Create Diet Plan" as UC4
    usecase "Add Food Item" as UC5
    usecase "View Dashboard" as UC6

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
```

## 2. Class Diagram
```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String password
        +Number height
        +Number weight
        +Number age
        +register()
        +login()
        +calculateBMR()
    }

    class DietPlan {
        +String id
        +String userId
        +Date date
        +List~FoodItem~ items
        +Number totalCalories
        +addFood(FoodItem)
        +removeFood(foodId)
    }

    class FoodItem {
        +String name
        +Number calories
        +Number protein
        +Number carbs
        +Number fat
    }

    User "1" -- "*" DietPlan : has
    DietPlan "1" -- "*" FoodItem : contains
```

## 3. Sequence Diagram (Login)
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant DB

    User->>Frontend: Enter Credentials
    Frontend->>API: POST /api/auth/login
    API->>DB: Find User by Email
    DB-->>API: User Data
    API->>API: Validate Password
    API->>API: Generate JWT
    API-->>Frontend: Return Token
    Frontend-->>User: Redirect to Dashboard
```

## 4. Activity Diagram (Create Diet Plan)
```mermaid
graph TD
    A[Start] --> B{Is Logged In?}
    B -- No --> C[Redirect to Login]
    B -- Yes --> D[Go to Diet Planner]
    D --> E[Enter Diet Details]
    E --> F[Add Food Items]
    F --> G[Save Plan]
    G --> H[Update Database]
    H --> I[Show Success Message]
    I --> J[End]
```
