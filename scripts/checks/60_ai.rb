# frozen_string_literal: true

expect_match('/ai/', %r{<title>AI · Ahmet Korkmaz</title>}, 'AI title')
expect_match('/ai/', %r{<h1[^>]*>AI</h1>}, 'AI heading')
expect_match('/ai/', %r{<a class="active" href="/ai/"}, 'AI menu link marked active')
expect_match('/ai/', %r{<h2 class="section-title">MCP servers</h2>}, 'MCP servers section')
expect_match('/', %r{href="/ai/"}, 'AI link on home')
expect_no_match('/', %r{class="active" href="/ai/"}, 'AI link active on home')

servers = {
  'checkout-test-mcp' => 'checkout-test-mcp',
  'seo-probe-mcp' => 'seo-probe-mcp'
}

servers.each do |slug, title|
  path = "/ai/#{slug}/"
  expect_match(path, %r{<h1[^>]*>#{title}</h1>}, "#{title} heading")
  expect_match(path, %r{<title>#{title} · Ahmet Korkmaz</title>}, "#{title} page title")
  expect_match(path, %r{<a class="active" href="/ai/"}, 'AI menu link marked active')
  expect_match(path, %r{<a class="back" href="/ai/">}, 'back link to the AI page')
  expect_match(path, %r{href="https://github.com/ahmetkorkmaz3/#{slug}"}, "#{title} source button")
  expect_match(path, %r{href="https://www.npmjs.com/package/#{slug}"}, "#{title} npm button")
  badge = %r{<a class="glama" href="https://glama.ai/mcp/servers/ahmetkorkmaz3/#{slug}"[^>]*><img src="https://glama.ai/mcp/servers/ahmetkorkmaz3/#{slug}/badges/score.svg"}
  expect_match(path, badge, "#{title} Glama badge")
  expect_match('/ai/', badge, "#{title} Glama badge on the AI page")
  expect_match('/ai/', %r{<a href="#{path}">#{title}<span class="arrow">}, "AI page link to #{slug}")
end

ai = read_page('/ai/')
if ai
  positions = servers.keys.map { |slug| ai.index(%(href="/ai/#{slug}/")) }
  FAILURES << '/ai/: servers missing or not in the order field order' if positions.include?(nil) || positions != positions.sort
end

# The projects keep their own back link and have no Glama badge.
expect_no_match('/', /class="glama"/, 'Glama badge on home')
expect_match('/projects/contra/', %r{<a class="back" href="/#projects">}, 'project back link')
expect_match('/llms.txt', %r{\[checkout-test-mcp\]\(https://ahmetkorkmaz3.github.io/ai/checkout-test-mcp/\)}, 'AI work in llms.txt')
