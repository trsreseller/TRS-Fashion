# TRS Fashion

A responsive fashion storefront built with HTML, CSS, JavaScript modules and Firebase.

## Current setup
- Hosting target: GitHub Pages
- Firebase project: `trs-fashion`
- Product source: Cloud Firestore collection named `products`
- Cart: browser localStorage (key: `trsFashionCart`)

## Initial product document fields
The storefront currently supports these optional fields:
- `name` or `title` (string)
- `price`, `sellPrice` or `salePrice` (number)
- `image` or `imageUrl` (string URL), or `images` (array of URLs)
- `category` or `categoryName` (string)
- `sku` (string)

The final product schema and admin workflow will be aligned before production use.

## Important security note
Firebase web configuration is intended to be present in browser code. It does not protect database data. Configure and test restrictive Firestore Security Rules and Firebase Authentication before adding real customer, order, or admin data.

## Deploy
In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. GitHub Pages will publish the root `index.html`.
