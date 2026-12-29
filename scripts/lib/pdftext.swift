// Prints the text layer of a PDF, page by page ("=== page N"). macOS only (PDFKit).
import PDFKit
let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
var out = ""
for i in 0..<doc.pageCount { out += "=== page \(i+1)\n" + (doc.page(at: i)?.string ?? "") + "\n" }
FileHandle.standardOutput.write(out.data(using: .utf8)!)
