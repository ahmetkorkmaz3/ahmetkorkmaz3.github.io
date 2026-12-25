# frozen_string_literal: true

# model-viewer sets height: 150px on :host. height: auto lets aspect-ratio set the height.
expect_match('/assets/css/site.css', /\.viewer model-viewer \{[^}]*height: auto;/, 'viewer height from aspect-ratio')

contra_page = '/3d/contra-heatmap/'
expect_match(contra_page, /<model-viewer[^>]*camera-controls/, 'camera controls')
expect_match(contra_page, /<model-viewer[^>]*auto-rotate/, 'auto rotate')
expect_match(contra_page, %r{<model-viewer[^>]*alt="3D model of Contra Heatmap Calendar"}, 'viewer alt')
expect_match(contra_page, %r{src="https://cdn\.jsdelivr\.net/npm/@google/model-viewer@4\.0\.0/dist/model-viewer\.min\.js"}, 'viewer script')
expect_match(contra_page, %r{<model-viewer[^>]*src="/assets/3d/contra-heatmap/model\.glb"}, 'Contra viewer with the GLB file')
expect_match(contra_page, %r{href="/assets/3d/contra-heatmap/contra-ahmetkorkmaz\.stl" download>Download \.stl</a>}, 'STL download link')
expect_match(contra_page, %r{<a class="tile tile-video" href="/assets/3d/contra-heatmap/video\.mp4" data-type="video"}, 'video tile links to the video')
expect_match(contra_page, %r{<video src="/assets/3d/contra-heatmap/video\.mp4" poster="/assets/3d/contra-heatmap/video-poster\.jpg" autoplay muted loop playsinline}, 'looping muted video')
expect_match(contra_page, %r{<a class="tile" href="/assets/3d/contra-heatmap/2\.webp" data-type="image"><img src="/assets/3d/contra-heatmap/2\.webp"}, 'photo tile links to the photo')
expect_match(contra_page, %r{property="og:image" content="https://ahmetkorkmaz3\.github\.io/assets/3d/contra-heatmap/og\.jpg"}, 'og_image before the transparent cover')
expect_match(contra_page, %r{<dt>Printer</dt>\s*<dd>Creality Ender 3 S1</dd>}, 'Contra printer fact')
glb = File.join(SITE, 'assets/3d/contra-heatmap/model.glb')
FAILURES << 'model.glb: not a binary glTF file' unless File.file?(glb) && File.binread(glb, 4) == 'glTF'
%w[model.glb contra-ahmetkorkmaz.stl video.mp4 og.jpg 1.webp].each do |name|
  FAILURES << "contra-heatmap/#{name}: missing" unless File.file?(File.join(SITE, 'assets/3d/contra-heatmap', name))
end

# The photos are transparent, so a tile must give the background.
expect_match('/assets/css/site.css', /\.tile \{[^}]*background: var\(--surface\);/, 'tile background for transparent photos')
expect_match('/assets/js/main.js', /className = 'lightbox'/, 'lightbox script')

# The phone mount has four parts, so its viewer has the controls of assembly.js.
mount_page = '/3d/monitor-phone-mount/'
expect_match(mount_page, %r{<h1[^>]*>Monitor Phone Mount</h1>}, 'phone mount heading')
expect_match(mount_page, /<div class="assembly" hidden>\s*<button class="btn" type="button">Take apart</, 'assembly controls')
expect_match(mount_page, /<input type="range"[^>]*aria-label=/, 'assembly slider with a name')
expect_match(mount_page, %r{<script src="/assets/js/assembly\.js" defer>}, 'assembly script')
expect_match(mount_page, %r{href="/assets/3d/monitor-phone-mount/monitor-phone-mount-stl\.zip" download>Download the STL files}, 'STL package link')
expect_no_match(contra_page, /assembly\.js|class="assembly"/, 'assembly controls on a model with one part')
labels = (read_page(mount_page) || '').scan(/class="part-label[^>]*>([^<]+)</).flatten
FAILURES << "#{mount_page}: expected 4 part labels, found #{labels.inspect}" unless labels.sort == ['Bolt', 'Knob', 'Monitor clamp', 'Phone cradle']
%w[model.glb monitor-phone-mount-stl.zip video-in-use.mp4 video-hinge.mp4 og.jpg 1.webp 2.webp].each do |name|
  FAILURES << "monitor-phone-mount/#{name}: missing" unless File.file?(File.join(SITE, 'assets/3d/monitor-phone-mount', name))
end
mount_glb = File.join(SITE, 'assets/3d/monitor-phone-mount/model.glb')
FAILURES << 'phone mount model.glb: no "Take apart" animation' unless File.file?(mount_glb) && File.binread(mount_glb).include?('"name":"Take apart"')
