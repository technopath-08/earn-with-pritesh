<div align="center">

# EARN WITH PRITESH

**Personal mentorship platform and lightweight CRM dashboard built with HTML, CSS, Vanilla JavaScript, and Supabase; featuring cohort storytelling, lead capture, and an authenticated operator pipeline.**

[![Live Demo](https://img.shields.io/badge/LIVE%20DEMO-NETLIFY-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://earnwithpritesh.netlify.app/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JAVASCRIPT-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Supabase](https://img.shields.io/badge/SUPABASE-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)

<br />

<img src="assets/images/preview.png" alt="Earn with Pritesh Preview" width="850" />

</div>

## Overview

**Earn with Pritesh** combines a public-facing mentorship showcase with a lightweight internal CRM. Visitors can explore cohort stories and submit inquiries, while authenticated operators can manage incoming leads through a dedicated pipeline, all built with zero heavy frontend frameworks and deployed on **Netlify**. Originally created during the first year of my MCA while working part-time as a digital network marketer with Forever Living Products, it solved a real day-to-day need for organizing mentorship inquiries and follow-ups.

## Features

* **Cohort Storytelling** - Clean, conversion-focused sections highlighting mentorship value, structure, and testimonials.
* **Lead Capture Flow** - Captures prospective inquiries directly into **Supabase** (`leads` and `testimonials` tables).
* **Authenticated Operator Pipeline** - Protected dashboard view for reviewing and managing incoming leads.
* **Database-Level Validation** - Uses PostgreSQL `CHECK` constraints on `leads` and `testimonials` to enforce clean, valid data.
* **Zero-Framework Frontend** - Built strictly with pure HTML, CSS, and Vanilla JavaScript for fast loads and easy maintenance.

## Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript
* **Backend & Auth:** Supabase · PostgreSQL (`CHECK` constraints)
* **Deployment:** Netlify

## License

This project is open source and available under the [MIT License](LICENSE).
