# Boost converter calculator

[Embed URL](https://adafruit.github.io/Adafruit_Learning_System_Embeds/boost-calculator/) · [oEmbed JSON](https://adafruit.github.io/Adafruit_Learning_System_Embeds/boost-calculator/oembed.json)

Use the embed URL in the Learn editor to replace the raw HTML in [DIY Boost Calculator](https://learn.adafruit.com/diy-boost-calc/the-calculator). Estimates update as you type. Reset restores the guide’s example.

The calculator keeps the guide’s ideal model. For each combination of minimum and maximum input and output voltage, it computes duty cycle `D = 1 − Vin / Vout` and inductance `L = D × Vin × (1 − D) / (2 × f × Iout)`. It uses the largest of those four inductances to estimate peak current `Vin × D / (f × L)` at all four corners and reports the largest current. Minimum capacitance is `Iout / (Vripple × f)`. Diode estimates use maximum output voltage and peak inductor current.

No hardware, additional permissions, external services, or storage are required.
