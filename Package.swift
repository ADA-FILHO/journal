// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "Journal",
    platforms: [.iOS(.v17)],
    products: [
        .library(name: "Journal", targets: ["Journal"]),
    ],
    targets: [
        .target(
            name: "Journal",
            resources: [.copy("Web")]
        ),
    ],
    swiftLanguageModes: [.v5]
)
