"use client";

import { PANEL, PageHeader } from "../../components/ui";

export default function TestImagesPage() {
  const testImages = [
    {
      name: "Cloudinary Test",
      url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    },
    {
      name: "Placeholder",
      url: "https://via.placeholder.com/150",
    },
  ];

  return (
    <>
      <PageHeader title="Test image display" />
          <div className={`${PANEL} p-5`}>
            <p className="text-gray-600 mb-4">
              Testing image display to verify images are loading correctly:
            </p>
            <div className="space-y-4">
              {testImages.map((img, index) => (
                <div key={index} className="border p-4 rounded">
                  <h3 className="font-semibold mb-2">{img.name}</h3>
                  <p className="text-sm text-gray-500 mb-2 break-all">
                    {img.url}
                  </p>
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-32 h-32 object-cover rounded border"
                    onError={(e) => {
                      e.currentTarget.style.border = "2px solid red";
                      console.error("Failed to load:", img.url);
                    }}
                    onLoad={() => console.log("Loaded:", img.url)}
                  />
                </div>
              ))}
            </div>
          </div>
    </>
  );
}
