# Sano Apotheke

A responsive pharmacy website for presenting location information, services, and digital ordering options.

## Overview

Sano Apotheke is a multilingual, static web project built with HTML, CSS, and JavaScript. It provides a clear presentation of the pharmacy, pharmacy services, opening information, and external service partners.

> All changes to production content should be reviewed and approved by the pharmacy owner before deployment.

## Features

- Responsive desktop and mobile layout
- German and English content via `translations.json`
- Pharmacy information and service sections
- Impressum page
- SEO metadata, sitemap, and `robots.txt`
- Optimized local assets and vendor libraries
- Automated deployment to STRATO through GitHub Actions

## Technology Stack

- HTML5
- CSS3
- JavaScript
- Bootstrap
- Bootstrap Icons
- GitHub Actions
- SFTP deployment

## Project Structure

```text
.
├── index.html                 # Main website
├── impressum.html             # Legal notice
├── style.css                  # Site styles
├── script.js                  # Frontend behavior
├── translations.json          # Localized content
├── sitemap.xml
├── robots.txt
├── img/                       # Images and branding assets
├── vendor/                    # Locally vendored CSS and JavaScript
└── .github/workflows/deploy.yml
```

## Run Locally

No build step is required.

```bash
git clone https://github.com/othman-aldaood/sano-apotheke.git
cd sano-apotheke
```

Open `index.html` directly in a browser, or serve the directory locally:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deployment

The workflow `.github/workflows/deploy.yml` deploys the repository to a STRATO server over SFTP when changes are pushed to `main` or when the workflow is started manually.

The following GitHub Actions secrets are required:

- `STRATO_USERNAME`
- `STRATO_SERVER`
- `STRATO_PASSWORD`

## Maintenance

- Keep text and translations synchronized in `index.html` and `translations.json`.
- Verify all links, images, and pharmacy details before deployment.
- Compress new image assets before adding them to `img/`.
- Test layouts on both mobile and desktop viewports.

## License

No license has been specified for this repository.
