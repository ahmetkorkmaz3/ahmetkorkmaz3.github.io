# frozen_string_literal: true

# scripts/test.sh builds with JEKYLL_ENV=production, as GitHub Pages does, so every page loads the beacon.
beacon = %r{static\.cloudflareinsights\.com/beacon\.min\.js}
token = /data-cf-beacon', '\{"token": "5034787199f647ffb95fca7c502d3ffb"\}'/
['/', '/uses/', '/projects/michelin-turkiye/', '/recap/2026/'].each do |path|
  expect_match(path, beacon, 'Cloudflare Web Analytics beacon')
  expect_match(path, token, 'Cloudflare Web Analytics token')
end
