document.getElementById('capture-button').addEventListener('click', () => {
    const constraints = {
        video: { facingMode: "environment" },
        audio: false
    };

    navigator.mediaDevices.getUserMedia(constraints)
        .then(stream => {
            const video = document.createElement('video');
            video.srcObject = stream;
            video.play();

            video.onloadedmetadata = () => {
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);

                // Convert canvas to image data URL
                const imageDataUrl = canvas.toDataURL('image/jpeg');

                // Create a hidden image element to trigger GPS capture
                const hiddenImage = new Image();
                hiddenImage.onload = () => {
                    // Extract EXIF data to get GPS information
                    EXIF.getData(hiddenImage, function() {
                        const latitude = EXIF.getTag(this, 'GPSLatitude');
                        const longitude = EXIF.getTag(this, 'GPSLongitude');
                        if (latitude && longitude) {
                            console.log('Latitude:', latitude);
                            console.log('Longitude:', longitude);
                        } else {
                            console.log('No GPS data found.');
                        }
                    });
                };
                hiddenImage.src = imageDataUrl;

                // Display the captured image (optional)
                const imagePreview = document.getElementById('image-preview');
                imagePreview.src = imageDataUrl;
                imagePreview.style.display = 'block';

                // Stop the video stream
                stream.getTracks().forEach(track => track.stop());
            };
        })
        .catch(error => {
            console.error('Error accessing media devices.', error);
        });
});
