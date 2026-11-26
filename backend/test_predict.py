import cv2
from pathlib import Path
from inference import DRService

service = DRService("deployment")
image_folder = Path("test_images")

print("\nMODEL READY")
print("=" * 55)

for image_path in sorted(image_folder.iterdir()):
    if image_path.suffix.lower() not in [".png", ".jpg", ".jpeg"]:
        continue

    image = cv2.imread(str(image_path))

    if image is None:
        print(f"\n{image_path.name}: Could not read image")
        continue

    result = service.predict(image, 0.05)

    print(f"\nImage: {image_path.name}")
    print(f"Decision: {result['decision']}")
    print(f"Probability: {result['probability']:.4f}")
    print(f"Threshold: {result['threshold']:.4f}")
    print(f"Exit used: {result['exit_used']}")
    print(f"GFLOPs used: {result['gflops_used']}")

print("\n" + "=" * 55)
print("PREDICTION TEST COMPLETED")
