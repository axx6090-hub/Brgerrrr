# فحص ملفات أيمن كرافت

أداة تطوير اختيارية تستخدم Blood 0.0.30 وتطبع حجم كل ملف يتجاوز 512 KiB مع مجموع أحجام الملفات. لا تُضاف الأداة إلى ملفات الموقع ولا تحتاج إلى بيانات الزوار. نفّذ من جذر المشروع بعد npm run build على جهاز فيه Blood وClang وwasm-ld.

```sh
cd tools/assetcheck
blood check
blood lint
blood test --engine vm
blood build assetcheck.main --target wasm32-wasip1 -o audit.wasm
cd ../..
node tools/assetcheck/audit.mjs
```

على ويندوز بدون أدوات MSVC استخدم Zig 0.15.2 من داخل tools/assetcheck بدلاً من أمر البناء أعلاه، ثم شغّل أمر Node من الجذر.

```powershell
blood build assetcheck.main --target wasm32-wasip1 --emit ir -o ir-asset
$files = Get-ChildItem ir-asset/*.ll | Select-Object -ExpandProperty FullName
zig cc -target wasm32-wasi -nostdlib '-Wl,--export=_start' -O1 @files -o audit.wasm
```

لفحص الصور قبل البناء يمكنك تمرير public/assets كمعامل أخير لأمر Node. حجم الملفات على القرص يختلف عن كمية البيانات التي يحملها الزائر.
