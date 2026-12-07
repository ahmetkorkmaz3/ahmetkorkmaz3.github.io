---
title: İncili Gastronomi Map
year: 2026
order: 1
summary: All 553 restaurants of the İncili Gastronomi Rehberi 2027 on one map, with a pearl filter, a visited checklist and a share image.
stack: [TypeScript, Vite, Leaflet]
repo: ahmetkorkmaz3/incili-gastronomi-rehberi-harita
demo: https://ahmetkorkmaz3.github.io/incili-gastronomi-rehberi-harita/
---

## What it does

The site shows each restaurant of the İncili Gastronomi Rehberi 2027 on one map. Each pin shows the pearl count of the restaurant.

- Filter the map by pearl count, from 1 to 5.
- Search by name, region, district, cuisine or pearl count. The search also works without Turkish letters.
- Open a restaurant to see its address, phone number, hours, price range and photos from Google Maps.
- Mark the restaurants you visited. The "Gittiklerim" checklist groups them by region and shows your count for each group.
- Make a share image of your map for X or an Instagram story, and share a link to your map.

## How it works

The site uses the code of the [MICHELIN Türkiye Map](/projects/michelin-turkiye/). A parser reads the guide PDF, and a geocoder turns the addresses into coordinates.

The site is not commercial and it is not an official site of the guide.
