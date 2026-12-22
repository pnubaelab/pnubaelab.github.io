# `jekyll serve` only: WEBrick answers a resumed download (Range + If-Range)
# with 304 instead of the requested bytes, which stops videos after a few
# seconds. If-Range must yield the range, or the whole file if it has changed.
module WebrickIfRange
  def not_modified?(req, res, mtime, etag)
    validator = req["if-range"]
    return super unless validator

    current = WEBrick::HTTPUtils.split_header_value(validator).include?(etag)
    current ||= begin
      Time.httpdate(validator) >= mtime
    rescue ArgumentError
      false
    end
    req.header.delete("range") unless current
    false
  end
end

Jekyll::Hooks.register :site, :after_init do |site|
  if site.config["serving"]
    require "webrick"
    WEBrick::HTTPServlet::DefaultFileHandler.prepend(WebrickIfRange)
  end
end
