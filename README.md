# Sliders Supplier Form System

A modern, highly-responsive internal web application built for the **Sliders Agency** team to manage, submit, and track supplier payment requests.

This application acts as a secure frontend interface that bi-directionally synchronizes with a Google Sheet, making the spreadsheet the absolute source of truth for administrative tracking while providing a premium user experience for the team.

## ✨ Features

- **Google Sheets Synchronization**: All forms submitted are instantly appended to a Google Sheet. Both the User and Admin dashboards fetch their data directly from the Google Sheet in real-time, allowing admins to update the status in Excel and have it instantly reflect on the website.
- **Dynamic Selectors**: "Project", "Supplier", and "Requester" fields are dynamic dropdowns populated from a Firebase database. Users can seamlessly add new entities on-the-fly without leaving the form.
- **Role-Based Authentication**: Secure Email/Password login powered by Firebase Auth. Users are routed to a standard dashboard, while designated administrators (e.g., `kevin@sliders.agency`) have access to a global Admin Dashboard with direct links to edit the underlying Google Sheet.
- **Premium UI/UX**: Built with a custom "Glassmorphism" design system utilizing Vanilla CSS. Features include the signature `#E4002B` Sliders red, smooth micro-animations, backdrop blurs, and a clean, organized table layout.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS (Custom Glassmorphism Design System)
- **Database**: Firebase Firestore (for dynamic dropdown options: Projects, Suppliers, Requesters)
- **Authentication**: Firebase Auth
- **Data Storage / CMS**: Google Sheets API (`googleapis`)
