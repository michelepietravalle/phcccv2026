// PHCCCV2026 ritual.js
// Livello 7: eval è come mettere la panna sulla carbonara: puoi farlo, ma poi convivi con te stesso.
const forbiddenSpell = "Y29uc29sZS5sb2coIkxFVkVMIDcgRkxBRzoiLCAiUEhDQ0NWe2V2YWxfaXNfaG93X3lvdV9zdW1tb25fZGVtb25zfSIp";
(function() {
  const decoded = atob(forbiddenSpell);
  console.log("ritual.js loaded. Il demone dice: leggi forbiddenSpell e decodificalo.");
  // eval(decoded); // decommentare questo sarebbe barbarie. Ma puoi leggere decoded.
})();

// Bonus fragment: tag_conspiracy}


// LEVEL 11 // the coil remembers
// Frammento 2, apparentemente innocuo:
const coilWhisper = "cGhjY2N2MjAyNg==";
// Hint: atob(coilWhisper)
// Hint più esplicito: key_material = CSS_binary_ascii + atob(coilWhisper)
// Hint meno amichevole: sha256(key_material), primi 16 byte, XOR su assets/coil.dat dopo PAYLOAD=
