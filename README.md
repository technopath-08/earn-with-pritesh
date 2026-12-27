# Earn with Pritesh

Personal mentorship platform and lightweight CRM dashboard built with HTML, CSS, Vanilla JavaScript, and Supabase. Visitors can explore cohort stories and submit inquiries, while authenticated operators manage incoming leads through a protected pipeline dashboard.

## Preview

### Public Mentorship Site
![Earn with Pritesh Landing Page](assets/images/landing-preview.png)

### Authenticated CRM Dashboard
![Earn with Pritesh Operator Dashboard](assets/images/dashboard-preview.png)

*(Update the image paths above to match your actual filenames inside `assets/images/`.)*

## Overview

Earn with Pritesh combines a public-facing mentorship showcase with an internal lead-management CRM, built with zero frontend frameworks and deployed on Netlify.

Originally created during the first year of my MCA while working part-time in digital network marketing with Forever Living Products, it solved a practical day-to-day need for organizing mentorship inquiries and follow-ups in one place.

## Features

- **Cohort Storytelling:** Clean, conversion-focused sections highlighting mentorship value, structure, and testimonials.
- **Lead Capture Flow:** Submits prospective inquiries directly into Supabase (`leads` and `testimonials` tables).
- **Authenticated Operator CRM Dashboard:** Protected dashboard view for logging in, reviewing incoming leads, and managing the follow-up pipeline.
- **Database-Level Validation:** Uses PostgreSQL `CHECK` constraints on `leads` and `testimonials` to enforce clean, valid data.
- **Zero-Framework Frontend:** Built strictly with HTML5, CSS3, and Vanilla JavaScript for fast loads and straightforward maintenance.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend & Auth:** Supabase, PostgreSQL (`CHECK` constraints)
- **Deployment:** Netlify

## License

This project is open source and available under the MIT License.
