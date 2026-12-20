# Gulit

Gulit is a full-stack e-commerce application featuring product discovery, account management, shopping cart functionality and order history, with an integrated Stripe sandbox payment workflow.

## Features

- Product catalogue and category-based browsing
- Keyword search and product filtering
- Product detail pages
- Shopping cart and quantity management
- User registration and authentication
- Persistent order history
- Stripe sandbox payment integration
- Responsive user interface

## Technology Stack

| Layer                | Technologies                                |
| -------------------- | ------------------------------------------- |
| Frontend             | React, Vite, JavaScript, CSS Modules        |
| Backend              | Node.js, Express.js                         |
| Authentication       | Firebase Authentication                     |
| Database             | Cloud Firestore                             |
| Payment integration  | Stripe                                      |
| Cloud infrastructure | Google Cloud, Firebase Functions, Cloud Run |
| Frontend hosting     | Netlify                                     |
| Product data         | Fake Store API                              |
| Version control      | Git, GitHub                                 |

## Architecture

The React frontend communicates with Firebase for authentication and order management. An Express.js REST API running on Firebase Cloud Functions handles Stripe payment intent creation.

The frontend is configured for continuous deployment through GitHub and Netlify.

## Getting Started

1. Clone the repository.
2. Install dependencies using `npm ci`.
3. Create an `.env.local` file using `.env.example` as a template.
4. Configure your Firebase environment variables.
5. Start the development server using `npm run dev`.

## Payment Integration

Stripe is configured for sandbox testing. Checkout is currently disabled pending secure backend integration and end-to-end verification.

## Project Background

Originally developed during a full-stack software engineering bootcamp, the application has since evolved into Gulit, with an independent visual identity and improved functionality.

## Author

**Bereket Abate Gugsa**

[Portfolio](https://www.bereketabate.com) | [GitHub](https://github.com/Bereket48)
