import XCTest
/* Does what a person does: opens the game in Safari, adds it to the Home Screen, opens the icon, then cuts the connection and opens it again. */
final class Look: XCTestCase {
  let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"), home = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  let env = ProcessInfo.processInfo.environment
  var n = 0
  func snap(_ name: String) { let s = XCUIScreen.main.screenshot(); let f = String(format: "%02d-%@.png", n, name); n += 1; try? FileManager.default.createDirectory(atPath: "/tmp/shots", withIntermediateDirectories: true); do { try s.pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/shots/" + f)) } catch { print("SHOT FAILED", f, error) }; print("SHOT", f) }
  func tree(_ a: XCUIApplication, _ why: String) { let t = a.debugDescription; try? t.write(toFile: "/tmp/shots/tree-\(n)-\(why).txt", atomically: true, encoding: .utf8) }
  func find(_ a: XCUIApplication, _ labels: [String], _ secs: Double = 4) -> XCUIElement? {
    let end = Date().addingTimeInterval(secs)
    repeat { for l in labels { for q in [a.buttons, a.cells, a.menuItems, a.staticTexts, a.otherElements, a.collectionViews.cells, a.images] { let e = q.matching(NSPredicate(format: "label ==[c] %@ OR identifier ==[c] %@", l, l)).firstMatch; if e.exists && e.isHittable { return e } } }; usleep(300_000) } while Date() < end
    return nil
  }
  func tapAny(_ a: XCUIApplication, _ labels: [String], _ secs: Double = 4) -> Bool { if let e = find(a, labels, secs) { print("TAP", e.label, e.frame); e.tap(); return true }; print("NOT FOUND", labels); return false }
  func ctl(_ what: String) { let done = expectation(description: what); URLSession.shared.dataTask(with: URL(string: "http://localhost:8124/" + what)!) { d, _, e in print("CONTROL", what, d.map { String(decoding: $0, as: UTF8.self) } ?? "", e as Any); done.fulfill() }.resume(); wait(for: [done], timeout: 10) }
  func testLook() throws {
    continueAfterFailure = true
    let site = "http://localhost:8123/shoulder-check/"
    safari.launch(); sleep(3); snap("safari-start"); _ = tapAny(safari, ["Continue", "Not Now", "Close"], 2)
    if #available(iOS 16.4, *) { XCUIDevice.shared.system.open(URL(string: site)!) }
    sleep(7); snap("in-safari"); tree(safari, "safari")
    // get the game's own card out of the way
    _ = tapAny(safari, ["Play here for now"], 3); sleep(1); snap("in-safari-home")
    var shared = tapAny(safari, ["ShareButton", "Share"], 2)
    if !shared { if tapAny(safari, ["MoreMenuButton", "More", "PageMenuButton", "Page Menu", "PageFormatMenuButton", "Show Page Menu", "TabOptionsButton", "OverflowButton"], 3) { sleep(1); snap("menu"); tree(safari, "menu"); shared = tapAny(safari, ["Share", "ShareButton", "Share…"], 3) } }
    sleep(2); snap("share"); tree(safari, "share")
    var add = tapAny(safari, ["Add to Home Screen"], 2)
    if !add { _ = tapAny(safari, ["View More", "More", "Edit Actions…"], 2); sleep(1); snap("share-more"); tree(safari, "share-more"); add = tapAny(safari, ["Add to Home Screen"], 3); if !add { safari.swipeUp(); sleep(1); snap("share-swiped"); add = tapAny(safari, ["Add to Home Screen"], 3) } }
    sleep(3); snap("add-sheet"); tree(safari, "add")
    _ = tapAny(safari, ["Add"], 4); sleep(4); snap("home-screen"); tree(home, "home")
    func icon() -> XCUIElement { home.icons.matching(NSPredicate(format: "label BEGINSWITH %@", "Shoulder Check")).firstMatch }
    guard icon().waitForExistence(timeout: 8) else { print("NO ICON"); return }
    icon().tap(); sleep(3); snap("app-first-open"); sleep(6); snap("app-ready")
    // tap around by position: bottom bar, then a subject, then settings
    let w = XCUIApplication(bundleIdentifier: "com.apple.webapp"); tree(w, "webapp")
    func at(_ x: Double, _ y: Double) { home.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap() }
    if tapAny(w, ["Road trip"], 3) { sleep(2); snap("app-trip") }
    if tapAny(w, ["Garage"], 2) { sleep(2); snap("app-garage") }
    if tapAny(w, ["Study"], 2) { sleep(2) }
    if tapAny(w, ["Settings"], 2) { sleep(1); snap("app-settings"); _ = tapAny(w, ["Close"], 2) }
    // no connection at all, and a cold start
    XCUIDevice.shared.press(.home); sleep(2); ctl("off"); w.terminate(); sleep(2); icon().tap(); sleep(5); snap("app-no-internet"); tree(w, "offline")
    ctl("on"); sleep(1)
  }
}
