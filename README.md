[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/ei0W76UG)
# Campus Buddy

##  Overview

This repository represents the culminating project for CSCI 4300 – Web Programming at UGA.  
Our team collaboratively designed, developed, and deployed this full-stack web application using React + Next.js, Node.js and MongoDB. 

---

## Our Team - Campus Buddy

| Member Name      | GitHub Username      | Role               |
|------------------|----------------------|--------------------|
|Mia Liang         |mialx1234             |Project Leader      |
|Jordon Adams      |jordonadams04         |Project Manager     |
|Ishaan Chitre     |ishaanchitre12        |Communication Leader|
|Jon Caiazzo       |Jon-C12               |GitHub Captain      |

---

## Project Features (Example)

- Authentication & Profile Management** (sign-up, login, and profile updates with followed courses)  
- Course Discussions & Comments** (create, edit, delete, and browse class-specific discussion threads)  
- Professor Reviews & Ratings** (submit reviews, rating scores, tag feedback, and view top-rated professors)  
- Mini-Courses & Topic Discovery** (student-created topics plus YouTube-powered tutorial search)  
- Responsive UI & Navigation** (mobile-friendly pages, route-based navigation, and reusable components)  

---

## Repository Structure

```
│── {project-name}
│   └── src
│       └── app - App Router pages & API routes
│            └──   components → list components
│            └──   models → Mongoose schemas / MongoDB models
│── design - mockups.md 
│── images - mockup images, etc.
└── status - WEEKLY_STATUS.md

```

---

## Tech Stack

| Layer             | Technology                                   |
|-------------------|----------------------------------------------|
| Frontend          | React + Next.js (App Router)                 |
| Backend           | Next.js API Routes / Node.js                 |
| Database          | MongoDB + Mongoose                           |
| Styling           | Tailwind CSS ?? / Custom CSS Modules ??      |
| Authentication    | NextAuth.js                                  |

---

## Run the development server

```
npm run dev
```

The project should now be running at:
    http://localhost:3000

## API Endpoints

| Method      | Endpoint             | Description            |
| ----------- | -------------------- | ---------------------- |
| POST        | /api/auth/login      | Authenticate user and return profile |
| POST        | /api/auth/signup     | Create a new user account |
| PUT         | /api/auth/update     | Update user profile, courses, and password |
| GET         | /api/courses         | List courses (supports code/search/limit query) |
| POST        | /api/courses         | Create a course |
| PATCH       | /api/courses         | Update a course by course code |
| GET         | /api/courses/[id]    | Course detail route (currently returns not implemented) |
| GET         | /api/discussions     | List discussions (supports courseCode/tag/search/limit query) |
| POST        | /api/discussions     | Create a discussion post |
| GET         | /api/discussions/[id] | Get one discussion |
| PATCH       | /api/discussions/[id] | Update one discussion |
| DELETE      | /api/discussions/[id] | Delete one discussion and its comments |
| GET         | /api/discussions/[id]/comments | List comments for a discussion |
| POST        | /api/discussions/[id]/comments | Create a comment for a discussion |
| DELETE      | /api/discussions/[id]/comments/[commentId] | Delete a specific comment |
| GET         | /api/minicourses     | List mini-course subjects |
| POST        | /api/minicourses     | Create mini-course subject |
| GET         | /api/professor-reviews | List professor reviews (supports filters/search) |
| POST        | /api/professor-reviews | Create a professor review |
| GET         | /api/professors      | List professor summaries |
| GET         | /api/professors/[name] | Get professor profile summary |
| GET         | /api/professors/[name]/reviews | List reviews for one professor |
| GET         | /api/youtube         | Fetch mini-course videos (YouTube API with fallback data) |

## Database Models
User
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| username | String | Unique username |
| email    | String | Unique email    |
| password | String | User password |
| bio      | String | User profile bio |
| major    | String | User major |
| followedCourses | [{ code, name }] | Followed courses list |
| role     | String | student/admin |

Course
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| code     | String | Unique course code |
| title    | String | Course title |
| professor | String | Professor name(s) |
| department | String | Department name |
| averageRating | Number | Aggregate course rating |
| createdBy | ObjectId | User who created course |

Post (Discussion)
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| title    | String | Discussion title |
| content  | String | Discussion content |
| author   | ObjectId | User reference |
| authorName | String | Author display name |
| course   | ObjectId | Course reference |
| courseCode | String | Related course code |
| tags     | [String] | Discussion tags |
| upvotes  | Number | Vote count |
| commentsCount | Number | Number of comments |
| resources | [ObjectId] | Linked resource refs |

Comment
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| postId   | ObjectId | Discussion post reference |
| author   | ObjectId | User reference |
| authorName | String | Author display name |
| body     | String | Comment text |

ProfessorReview
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| professorName | String | Professor name |
| department | String | Department name |
| course   | ObjectId | Course reference |
| courseCode | String | Related course code |
| reviewTitle | String | Review headline |
| reviewText | String | Review content |
| author   | ObjectId | User reference |
| authorName | String | Author display name |
| rating   | Number | Rating from 1 to 5 |
| tags     | [String] | Review tags |
| likes    | Number | Like count |

MiniCourseSubject
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| subject  | String | Unique mini-course subject |
| createdBy | ObjectId | Creator reference |

Resource
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| title    | String | Resource title |
| type     | String | youtube/pdf/link/github/textbook |
| url      | String | Resource URL |
| addedBy  | ObjectId | User reference |
| course   | ObjectId | Course reference |
| price    | Number | Textbook price (optional) |
| condition | String | Textbook condition (optional) |

Review
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| user     | ObjectId | User reference |
| course   | ObjectId | Course reference |
| rating   | Number | Rating from 1 to 5 |
| comment  | String | Course review comment |

Tutorial
| Field    | Type   | Description     |
| -------- | ------ | --------------- |
| title    | String | Tutorial title |
| description | String | Tutorial summary |
| author   | ObjectId | Author reference |
| content  | [{ title, body, resourceLinks }] | Tutorial sections |
| tags     | [String] | Tutorial tags |
| rating   | Number | Tutorial rating |

## Client Routes
| Route         | Description       |
| ------------- | ----------------- |
| `/`           | Main dashboard with recent discussions and top-rated professors |
| `/about`      | Team/project overview page |
| `/courses`    | Course catalog with search and filtering |
| `/courses/[courseCode]` | Individual course page with discussions and professor summaries |
| `/discussions/[discussionId]` | Single discussion thread with comments |
| `/login`      | Sign-in page |
| `/mini-courses` | Student mini-courses and YouTube-powered tutorial discovery |
| `/professors/[professorName]` | Professor detail page with reviews, ratings, and tags |
| `/profile`    | User profile and saved activity |
| `/signup`     | New account registration page |

Bonus Examples:
| Bonus Feature | Status in Campus Buddy | Evidence |
| ------------- | ---------------------- | -------- |
| Topic tags (Web Development, Cybersecurity, AI/ML, etc.) | Implemented | Tags are supported in discussions, professor reviews, and mini-course filtering. |
| Top-Rated Professors leaderboard | Implemented | Homepage shows Top-Rated Professors using `/api/professors` sorted by average rating and review count. |
| Ratings / feedback | Implemented | Course and professor ratings are stored and displayed; professor review flow includes rating + feedback text. |
| Textbook exchange | Partial (model support) | `Resource` schema includes `type: textbook` with optional `price` and `condition` fields for marketplace-style listings. |

## Future Improvements
- what would you like to do next?

## Acknowledgements
- kudos to ....
