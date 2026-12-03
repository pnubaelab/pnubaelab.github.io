require 'open3'
require_relative '../bin/asset_cache'
require_relative 'photo_dimensions'

module Jekyll
  # Average color per photo, shown as a placeholder while the image loads.
  # Results are content-addressed in the shared build cache, so each image is
  # decoded once ever (not once per build).
  class PhotoColorsGenerator < Generator
    safe true
    priority :low

    CACHE_NAMESPACE = 'photo-color-v1'.freeze

    def generate(site)
      documents = PhotoDimensionsGenerator::COLLECTIONS.flat_map { |name| site.collections[name]&.docs || [] }
      return if documents.empty?

      source = File.realpath(site.source)
      cache = SiteAssetCache.new(File.expand_path(site.config['cache_dir'] || '.jekyll-cache', site.source), CACHE_NAMESPACE)
      documents.each do |document|
        document.data.delete('photo_color')
        path = local_image(source, document.data['img'])
        next unless path

        color = cached_color(cache, path)
        document.data['photo_color'] = color if color
      rescue SystemCallError, ArgumentError
        next
      end
    end

    private

    def local_image(source, image)
      return unless image.is_a?(String) && !image.empty?
      return if image.start_with?('//') || image.match?(/\A[a-z][a-z0-9+.-]*:/i)

      path = File.realpath(File.join(source, image.sub(%r{\A/+}, '')))
      return unless path.start_with?(source + File::SEPARATOR) && File.file?(path)

      path
    end

    def cached_color(cache, path)
      key = cache.key(CACHE_NAMESPACE, Digest::SHA256.file(path).hexdigest)
      if (cached = cache.lookup(key))
        value = File.read(cached).strip
        return value if value.match?(/\A#\h{6}\z/)
      end

      color = average_color(path)
      return unless color

      Tempfile.create('photo-color-') do |file|
        file.write(color)
        file.flush
        cache.store(key, file.path)
      end
      color
    end

    def average_color(path)
      # jpeg:size lets libjpeg decode at reduced scale, which keeps misses fast.
      output, _error, status = Open3.capture3(
        'convert', '-define', 'jpeg:size=64x64', "#{path}[0]",
        '-resize', '1x1!', '-alpha', 'off', '-depth', '8',
        '-format', '%[hex:u.p{0,0}]', 'info:'
      )
      return unless status.success?

      match = output.strip.match(/\A(\h{6})/)
      "##{match[1].downcase}" if match
    rescue SystemCallError
      nil
    end
  end
end
