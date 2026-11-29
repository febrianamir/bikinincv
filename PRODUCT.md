# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People applying for jobs who need a clean, professional CV quickly. Indonesian
and English-speaking users carry equal weight; neither language is a secondary
audience. Within that, the realistic range runs from fresh graduates writing
their first CV to experienced professionals changing jobs.

Their job: produce an A4 PDF CV they can send to an employer or upload to a job
portal, tailor copies of it for different applications, and come back to edit
it later.

## Product Purpose

BikininCV is a free CV maker that runs entirely in the browser: pick a
template, fill in details, see a live preview, and download a PDF.

It is two things at once, and both count as success:

- **A real public tool:** people actually make and send CVs with it.
- **A portfolio piece for Febrian Amir:** the product's craft represents the
  author's work (footer credit links to febrianamir.com).

## Positioning

- **Fully free, no tiers.** Every template and feature is available to
  everyone; there is no premium plan, paywall, or forced watermark.
- **Private by construction.** No accounts, no server, no database. CVs live
  only in the browser's `localStorage`, and the PDF is generated on the
  device. Nothing about the user's CV leaves their machine.
- **What you see is what you send.** The preview is the real PDF drawn with
  pdf.js, so it always matches the download.
- **Real-text, ATS-readable PDFs.** Text is selectable and searchable, links
  are clickable; nothing is rasterised.

## Operating Context

- Used in a desktop or mobile browser, usually in one focused session to make
  or update a CV before an application deadline.
- Output is an A4 PDF sent by email or uploaded to job portals and applicant
  tracking systems (ATS).
- People keep several versions of a CV and duplicate one to tailor it per
  application.
- Data is per browser: moving devices means exporting a JSON backup and
  importing it elsewhere. Clearing browser data or private browsing loses CVs,
  and the product says so plainly.

## Capabilities and Constraints

- **Surfaces:** landing page, CV list ("My CVs"), editor (content and design
  panels with live PDF preview), privacy policy, terms, not-found page.
- **Editor:** header with photo, summary, skills, experience, education,
  languages, certificates; drag-and-drop ordering of items and of sections
  across columns; five templates; layouts (one column, sidebar left, sidebar
  right); fonts (Roboto, Inter, Arial, Times New Roman); colours, underline
  style, spacing, margins, contact icons, optional footer.
- **Languages:**
  - The UI is in Indonesian and English, switchable at any time. It defaults
    from the browser's language and falls back to Indonesian.
  - Each CV has its own content language, which controls fixed PDF words
    such as "Present" / "Sekarang".
- **Technical:** static single-page app (React, TypeScript, Vite, Tailwind CSS
  v4, shadcn/ui) with hash routing, so it runs on any static host. PDFs are
  built with `@react-pdf/renderer`; nothing requires a backend.
- **Undecided:** the production domain and hosting.

## Brand Commitments

- **Name:** BikininCV.
- **Author:** Febrian Amir. The footer credits "Febrian Amir" linking to
  https://febrianamir.com; the optional PDF footer links to febrianamir.com.
- **Contact:** febrianamir.work@gmail.com (privacy and terms pages).
- **Voice:** plain, direct and friendly. Indonesian copy uses the informal
  "kamu".

## Evidence on Hand

- Five real template thumbnails in `public/templates/001–005.webp`.
- A realistic example CV ("Andi Pratama") in Indonesian and English
  (`src/features/resume/sample.ts`), usable for demos and previews.
- The product itself: a live preview and real PDFs can be shown directly.
- **None of the following exist; never invent them:** user counts, download
  numbers, testimonials, ratings, press, company logos or "trusted by" claims.

## Product Principles

1. **Never hold the CV hostage.** Free means everything, with no upsell
   moments; the user's data stays theirs, on their device, exportable at any
   time.
2. **The output is the product.** A clean, correct, readable PDF outranks any
   interface flourish. The page breaks, the text extraction and what the
   preview shows must be right.
3. **Equal in both languages.** Indonesian and English are both first-class.
   Copy, layouts and PDF wording must work fully in each, never one
   translated as an afterthought.
4. **Honest about local storage.** Say plainly where data lives and what loses
   it; make backup easy rather than hiding the trade-off.
5. **Craft is part of the pitch.** As a portfolio piece, the details (states,
   motion, edge cases) are held to a professional bar.
