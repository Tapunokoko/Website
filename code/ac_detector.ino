// AC detector - ENGR 341 DLA
//
// Pin D9 makes a 0 to 5 V square wave (the "AC" source) with tone().
// A0 reads PK (the peak detector output), A1 reads the LM358 comparator output.
// Open the Serial Plotter at 115200 baud to watch both.

const int FREQ = 100;                      // 50, 100, 1000 (tone() minimum is 31 Hz)
const bool BLINK = true;                   // true = AC on 2 s, off 2 s
const unsigned long ON_MS = 2000, OFF_MS = 2000;

void setup() {
  Serial.begin(115200);
}

void loop() {
  tone(9, FREQ);                           // AC on
  watch(ON_MS);
  if (BLINK) {                             // AC off
    noTone(9);
    watch(OFF_MS);
  }
}

// Prints PK (A0) and comparator (A1) in volts for 'ms' milliseconds
void watch(unsigned long ms) {
  unsigned long t0 = millis();
  while (millis() - t0 < ms) {
    Serial.print("PK:");
    Serial.print(analogRead(A0) * 5.0 / 1023, 2);
    Serial.print(" comparator:");
    Serial.println(analogRead(A1) * 5.0 / 1023, 2);
    delay(10);
  }
}
