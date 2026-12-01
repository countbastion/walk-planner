#!/bin/sh
# Rebuilds index.html (single self-contained file) from src/
node -e '
const fs=require("fs");let h=fs.readFileSync("src/shell.html","utf8");
h=h.replace("/*OSGB*/",()=>fs.readFileSync("src/osgb.js","utf8")).replace("/*MAIN*/",()=>fs.readFileSync("src/main.js","utf8"));
fs.writeFileSync("index.html",h);'
