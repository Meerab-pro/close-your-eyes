# Close Your Eyes

Close your eyes. Touch a famous painting. Hear what is in it.

- **Play:** four hidden paintings. Listen, guess, then open your eyes.
- **I can't see the screen:** a voice describes the painting and names each part you touch. Arrow keys work too.
- **Use your own picture:** circle things, name them, and save one file for someone who can't see it. Pictures never leave the device.

No libraries and no recordings: every sound is made with maths in `js/noise.js`. Where things are in each painting is marked by hand in `js/paintings.js`.

Run it: `python3 -m http.server` then open http://localhost:8000. Tests: `node --test tests/`.

**Honest limits:** not yet tested by blind people. The sounds were chosen by hand. It does not recognise objects in your own pictures.

Paintings are public domain, from Wikimedia Commons: [The Great Wave](https://commons.wikimedia.org/wiki/File:Tsunami_by_hokusai_19th_century.jpg), [The Starry Night](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg), [Impression, Sunrise](https://commons.wikimedia.org/wiki/File:Monet_-_Impression,_Sunrise.jpg), [Girl with a Pearl Earring](https://commons.wikimedia.org/wiki/File:1665_Girl_with_a_Pearl_Earring.jpg).

AI (Claude) suggested the idea and wrote the code.
