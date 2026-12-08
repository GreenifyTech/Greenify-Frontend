# Screenshots for the committee

Ten screens, each in the two states that matter for a bilingual shop: English
light and Arabic dark. They are the whole product at a glance, not a tour.

| file | what it shows |
| --- | --- |
| `home-en-light.png` | the home page: search, the two calls to action, categories, featured plants |
| `home-ar-dark.png` | the same in Arabic, right to left, dark |
| `shop-en-light.png` | the catalogue with filters, sort and the product grid |
| `shop-ar-dark.png` | the same in Arabic, right to left, dark |
| `product-en-light.png` | a product page: photo with its licence line, care facts, buy box |
| `product-ar-dark.png` | the same in Arabic, right to left, dark |
| `doctor-en-light.png` | the AI Doctor with its suggested questions |
| `doctor-ar-dark.png` | the same in Arabic, right to left, dark |
| `admin-en-light.png` | the admin analytics screen |
| `admin-ar-dark.png` | the same in Arabic, right to left, dark |

## How these were taken

Against the local build from commit `2c4ac1c`, on a freshly seeded local
database, at 1440x1000, with the site's own demo accounts. They are not captures
of the deployed site: the frontend deployment is frozen at `d1908e5` while the
hosting account's deploy limit clears, so the deployed site is a few commits
behind these.

Regenerate them by running the capture harness against a local build; the seed
resets the database first, so the numbers in the shots are the seeded ones and
not anybody's real trade.
