# Jugnu source

`core.js` draws everything in raw WebGL2 with no libraries. `page.src.html` is the page around it. `node mk.cjs` joins them with the packed data into `../jugnu.html`.

`mkdata.cjs` shows how the data was packed from GeoNames (CC BY 4.0) and Natural Earth (public domain). It needs those source files, which are not in this repo.
