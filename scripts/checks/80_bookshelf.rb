# frozen_string_literal: true

require 'json'

BOOKSHELF = 'bookshelf/index.html'

expect_match BOOKSHELF, %r{<link rel="canonical" href="https://ahmetkorkmaz3\.github\.io/bookshelf/">}, 'a canonical link'
expect_match BOOKSHELF, /<meta property="og:image" content="[^"]+og\.png">/, 'an OG image'
expect_no_match BOOKSHELF, /Okunmadı|Yarım kaldı|2027 Hedefi/, 'private data from the book list'
expect_match BOOKSHELF, /<html lang="tr">/, 'the Turkish language'
expect_no_match BOOKSHELF, %r{<span class="by">\s*</span>}, 'an empty author'

if (html = read_page(BOOKSHELF))
  items = html.scan(/<li data-book="(\d+)"/).flatten.map(&:to_i)
  shelves = JSON.parse(html[%r{<script type="application/json" id="books-data">(.*?)</script>}m, 1])['shelves']
  books = shelves.flat_map { |shelf| shelf['items'].flat_map { |item| item['pile'] || [item] } }
  FAILURES << "#{BOOKSHELF}: expected the list to have every book in order" unless items == (0...books.size).to_a
  reading = books.count { |book| book['reading'] }
  FAILURES << "#{BOOKSHELF}: expected #{reading} \"Şu an okuyorum\" tags in the list" unless html.scan('<em>Şu an okuyorum</em>').size == reading
end

expect_match '/uses/', %r{<a class="use-inner" href="/bookshelf/">}, 'the bookshelf card'
expect_match 'index.html', %r{<a href="/bookshelf/">}, 'a link to the bookshelf in About'
