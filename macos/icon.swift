import AppKit
let directory = URL(fileURLWithPath: CommandLine.arguments[1])
for size in [16,32,128,256,512] {
    for scale in 1...2 {
        let n = size * scale
        let image = NSBitmapImageRep(bitmapDataPlanes:nil, pixelsWide:n,pixelsHigh:n,bitsPerSample:8,
            samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
        NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:image)
        let g = NSGraphicsContext.current!.cgContext
        g.scaleBy(x:CGFloat(n)/1024,y:CGFloat(n)/1024)
        let box = NSBezierPath(roundedRect:NSRect(x:80,y:80,width:864,height:864),xRadius:192,yRadius:192)
        NSGradient(starting:NSColor(srgbRed:0.05,green:0.2,blue:0.33,alpha:1),ending:.black)!.draw(in:box,angle:-67)
        g.translateBy(x:512,y:512)
        g.setLineCap(.round)
        for (r,c) in [(310.0,NSColor.systemTeal),(215.0,.systemBlue),(128.0,.systemOrange)] {
            g.setStrokeColor(c.cgColor)
            g.setLineWidth(54)
            for i in 0..<8 {
                let a = Double(i) * Double.pi/4
                g.addArc(center:.zero,radius:r,startAngle:a+0.18,endAngle:a+0.61,clockwise:false)
                g.strokePath()
            }
        }
        g.setStrokeColor(NSColor.white.cgColor)
        g.setLineWidth(34)
        g.move(to:CGPoint(x:-290,y:-285))
        g.addCurve(to:CGPoint(x:280,y:290),control1:CGPoint(x:80,y:-170),control2:CGPoint(x:-100,y:190))
        g.strokePath()
        g.setFillColor(NSColor.white.cgColor)
        g.fillEllipse(in:CGRect(x:-52,y:-52,width:104,height:104))
        NSGraphicsContext.current = nil
        let filename = "icon_\(size)x\(size)" + (scale == 2 ? "@2x" : "") + ".png"
        try image.representation(using:.png,properties:[:])!.write(to:directory.appendingPathComponent(filename))
    }
}
