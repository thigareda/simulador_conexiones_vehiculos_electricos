// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Despachador backend por lista blanca estricta para los 20 simuladores CP-01..CP-20.
 * - Compilación real AVR (arduino-cli: uno / mega / nano) con wrappers seguros.
 * - Harness C++17 (g++) que replica las físicas deterministas de IoT/sims/cp*.js.
 * - Validación Python aislada (python3 -I) con contratos exactos por caso.
 * - Jamás construye rutas con entrada de usuario.
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Cargar simuladores deterministas para fallback y metadatos
const SIM_MODULES = Object.freeze({
  cp01: require("../../IoT/sims/cp01-grow-advisor.js"),
  cp02: require("../../IoT/sims/cp02-incubeggs.js"),
  cp03: require("../../IoT/sims/cp03-mi-fav.js"),
  cp04: require("../../IoT/sims/cp04-tlallinnova.js"),
  cp05: require("../../IoT/sims/cp05-beat.js"),
  cp06: require("../../IoT/sims/cp06-nomsense.js"),
  cp07: require("../../IoT/sims/cp07-sensorvital.js"),
  cp08: require("../../IoT/sims/cp08-veldron.js"),
  cp09: require("../../IoT/sims/cp09-aqua-sense.js"),
  cp10: require("../../IoT/sims/cp10-ictiomind.js"),
  cp11: require("../../IoT/sims/cp11-sigri.js"),
  cp12: require("../../IoT/sims/cp12-access.js"),
  cp13: require("../../IoT/sims/cp13-bicipremium.js"),
  cp14: require("../../IoT/sims/cp14-cyclotime.js"),
  cp15: require("../../IoT/sims/cp15-bambu-tecnohouse.js"),
  cp16: require("../../IoT/sims/cp16-incubadora-iotec.js"),
  cp17: require("../../IoT/sims/cp17-contador-biblioteca.js"),
  cp18: require("../../IoT/sims/cp18-riego-invernadero.js"),
  cp19: require("../../IoT/sims/cp19-sagrado-agave.js"),
  cp20: require("../../IoT/sims/cp20-techguard.js"),
});

const wrapAvr = (code, callLine) => `#include <Arduino.h>
${code}
void setup() { Serial.begin(9600); }
void loop() { ${callLine} }`;

const wrapCpp = (code, mainBody) => `#include <iostream>
#include <cmath>
#include <algorithm>
#include <iomanip>
${code}
int main() {
${mainBody}
  return 0;
}`;

export const CP_HARNESSES = Object.freeze({
  cp01: {
    id: "CP-01", arduinoFn: "controlGrowAdvisor", pythonFn: "analizar_grow_advisor",
    pythonSampleLine: "tempAmb=31.5,tempSuelo=24.0,airQ=820,luzLux=900,humAmb=42.0,uvIndex=8.5,alarm=0",
    checkPython: (o) => Boolean(o && o.malla_uv === true && o.ventilacion === true && o.estado === "ALERTA"),
    buildAvrSketch: (c) => wrapAvr(c, "int r=0; bool m=false,v=false,a=false; controlGrowAdvisor(28.0f,22.0f,500.0f,600.0f,50.0f,6.0f,false,r,m,v,a); Serial.println(a?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int r=0; bool m=false,v=false,a=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlGrowAdvisor(28.0f,22.0f,500.0f,900.0f,50.0f,8.2f,false,r,m,v,a); if(!m) ok1=false;
      controlGrowAdvisor(31.5f,22.0f,500.0f,600.0f,50.0f,5.0f,false,r,m,v,a); if(!v) ok2=false;
      controlGrowAdvisor(28.0f,22.0f,500.0f,600.0f,38.0f,5.0f,false,r,m,v,a); if(r<=0) ok3=false;
      controlGrowAdvisor(30.0f,22.0f,500.0f,600.0f,38.0f,5.0f,true,r,m,v,a); if(r!=0||v||!m||!a) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Malla UV activa con UV >= 7.5", "Ventilación activa a >= 30 °C", "Riego PWM en baja humedad", "Fail-safe ante falla de sensor"],
  },
  cp02: {
    id: "CP-02", arduinoFn: "controlIncubEggs", pythonFn: "evaluar_incubeggs",
    pythonSampleLine: "temp=39.2,hum=44.0,heater=0,fan=1,turn=1,alarm=1",
    checkPython: (o) => Boolean(o && o.alerta === true && o.causa_temp === "ALTA"),
    buildAvrSketch: (c) => wrapAvr(c, "int h=0; bool hu=false,f=false,t=false,a=false; controlIncubEggs(37.5f,55.0f,6.0f,false,h,hu,f,t,a); Serial.println(a?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int h=0; bool hu=false,f=false,t=false,a=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlIncubEggs(36.8f,55.0f,0.0f,false,h,hu,f,t,a); if(h<=0) ok1=false;
      controlIncubEggs(37.5f,48.0f,0.0f,false,h,hu,f,t,a); if(!hu) ok2=false;
      bool t0=false,t1=false; controlIncubEggs(37.5f,55.0f,1.0f,false,h,hu,f,t0,a); controlIncubEggs(37.5f,55.0f,7.0f,false,h,hu,f,t1,a); if(t0==t1) ok3=false;
      controlIncubEggs(36.0f,48.0f,7.0f,true,h,hu,f,t,a); if(h!=0||hu||!a) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Calefactor responde en frío", "Humidificador activa en baja humedad", "Alternancia periódica de volteo", "Fail-safe: calefactor OFF y alarma"],
  },
  cp03: {
    id: "CP-03", arduinoFn: "evaluarPulseraMiFav", pythonFn: "procesar_mifav",
    pythonSampleLine: "bpm=134,spo2=89.0,gsr=840,rfid=1,sos=1",
    checkPython: (o) => Boolean(o && o.nivel_riesgo === "CRITICO" && o.anonimizado === true),
    buildAvrSketch: (c) => wrapAvr(c, "bool v=false,b=false,l=false,s=false; evaluarPulseraMiFav(80.0f,97.0f,300.0f,true,false,v,b,l,s); Serial.println(s?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      bool v=false,b=false,l=false,s=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarPulseraMiFav(130.0f,89.0f,820.0f,true,false,v,b,l,s); if(!s) ok1=false;
      evaluarPulseraMiFav(88.0f,97.0f,800.0f,true,false,v,b,l,s); if(!v) ok2=false;
      evaluarPulseraMiFav(130.0f,89.0f,820.0f,false,false,v,b,l,s); if(s) ok3=false;
      evaluarPulseraMiFav(0.0f,0.0f,0.0f,true,true,v,b,l,s); if(s||!l) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["SOS con SpO2 < 92 %", "Alerta háptica con GSR alto", "Compuerta RFID bloquea SOS inválido", "Falla sensor: LED ON y CERO falso SOS"],
  },
  cp04: {
    id: "CP-04", arduinoFn: "evaluarSueloTlallinnova", pythonFn: "recomendar_cultivo",
    pythonSampleLine: "n=28,p=18,k=110,ph=5.1,hum=29.0,viab=54",
    checkPython: (o) => Boolean(o && Array.isArray(o.recomendaciones) && o.recomendaciones.length >= 2 && o.alerta_suelo === true),
    buildAvrSketch: (c) => wrapAvr(c, "int v=0; bool r=false,ca=false,np=false,a=false; evaluarSueloTlallinnova(40,25,130,6.5f,50,false,v,r,ca,np,a); Serial.println(v);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int v=0; bool r=false,ca=false,np=false,a=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarSueloTlallinnova(45,30,140,6.5f,50,false,v,r,ca,np,a); if(v<80||v>100) ok1=false;
      evaluarSueloTlallinnova(40,25,130,5.2f,50,false,v,r,ca,np,a); if(!ca) ok2=false;
      evaluarSueloTlallinnova(20,15,90,6.5f,50,false,v,r,ca,np,a); if(!np) ok3=false;
      evaluarSueloTlallinnova(20,15,90,0.0f,30,true,v,r,ca,np,a); if(ca||np||r||!a) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Cálculo de viabilidad 0–100 %", "Enmienda cal ante pH ácido", "Bandera NPK ante déficit", "Sonda pH abierta: congela dosis + alarma"],
  },
  cp05: {
    id: "CP-05", arduinoFn: "evaluarAlertaBeat", pythonFn: "analizar_beat_iomt",
    pythonSampleLine: "hr=158,spo2=86.5,hrv=14.0,motion=0.1,risk=3,esc911=1",
    checkPython: (o) => Boolean(o && o.escalar_911 === true && o.pii_enmascarada === true),
    buildAvrSketch: (c) => wrapAvr(c, "int rl=0; bool p=false,n=false,e=false; evaluarAlertaBeat(75,97,55,0.2f,false,rl,p,n,e); Serial.println(rl);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int rl=0; bool p=false,n=false,e=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarAlertaBeat(145,96,30,2.8f,false,rl,p,n,e); if(e) ok1=false;
      evaluarAlertaBeat(160,86,14,0.1f,false,rl,p,n,e); if(rl<3||!e) ok2=false; if(!n) ok3=false;
      evaluarAlertaBeat(0,0,0,0.1f,true,rl,p,n,e); if(e) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Filtra artefacto de movimiento", "Detecta riesgo nivel 3 combinado", "Avisa contacto junto con 911 sim.", "Falla electrodo: NO escala 911"],
  },
  cp06: {
    id: "CP-06", arduinoFn: "evaluarNomSense", pythonFn: "evaluar_cumplimiento_nom",
    pythonSampleLine: "luz=180,ruido=92.5,vib=5.4,hum=72.0,temp=33.2,alarm=1",
    checkPython: (o) => Boolean(o && o.cumple_nom === false && Array.isArray(o.incumplimientos) && o.incumplimientos.length >= 2),
    buildAvrSketch: (c) => wrapAvr(c, "bool wl=false,wr=false,wv=false,wt=false,a=false; evaluarNomSense(400,70,1.5f,50,24,false,wl,wr,wv,wt,a); Serial.println(a?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      bool wl=false,wr=false,wv=false,wt=false,a=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarNomSense(200,70,1,50,24,false,wl,wr,wv,wt,a); if(!wl) ok1=false;
      evaluarNomSense(400,90,1,50,24,false,wl,wr,wv,wt,a); if(!wr||!a) ok2=false;
      evaluarNomSense(400,70,6.2f,50,24,false,wl,wr,wv,wt,a); if(!wv) ok3=false;
      evaluarNomSense(-1,-1,-1,50,24,true,wl,wr,wv,wt,a); if(!a) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Alerta baja iluminación", "Alerta ruido >= 85 dB + buzzer", "Alerta vibración >= 5 m/s²", "Falla sensor: buzzer ON"],
  },
  cp07: {
    id: "CP-07", arduinoFn: "controlNodoMina", pythonFn: "gateway_sensorvital",
    pythonSampleLine: "temp=34.0,hum=82.0,luz=15,ruido=88,gas=460,link=0,lora=1,evac=1",
    checkPython: (o) => Boolean(o && o.evacuar === true && o.protocolo_activo === "LORAWAN"),
    buildAvrSketch: (c) => wrapAvr(c, "int l=0; bool s=false,b=false,lo=false; controlNodoMina(28,75,30,70,100,true,false,l,s,b,lo); Serial.println(l);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int l=0; bool s=false,b=false,lo=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlNodoMina(28,75,30,70,460,true,false,l,s,b,lo); if(l<3||!s) ok1=false;
      controlNodoMina(28,75,30,70,100,false,false,l,s,b,lo); if(!lo) ok2=false; if(!b) ok3=false;
      controlNodoMina(28,75,30,70,0,true,true,l,s,b,lo); if(l<3||!s||!lo) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Evacuación ante gas >= 420 ppm", "Conmutación a LoRaWAN sin HTTP", "Buffer local en corte HTTP", "Falla gas: nivel 3 + evac + LoRaWAN"],
  },
  cp08: {
    id: "CP-08", arduinoFn: "controlVelDron", pythonFn: "procesar_veldron",
    pythonSampleLine: "mq2=480,mq135=520,bat=22.0,bt=1,rth=1,alarm=1",
    checkPython: (o) => Boolean(o && o.accion === "RTH_EMERGENCIA" && o.gas_peligroso === true),
    buildAvrSketch: (c) => wrapAvr(c, "int fm=0; bool ab=false,bz=false,rt=false; controlVelDron(90,100,80,true,false,fm,ab,bz,rt); Serial.println(fm);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int fm=0; bool ab=false,bz=false,rt=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlVelDron(420,100,80,true,false,fm,ab,bz,rt); if(!ab) ok1=false;
      controlVelDron(90,100,20,true,false,fm,ab,bz,rt); if(!rt||fm!=3) ok2=false;
      controlVelDron(90,100,80,false,false,fm,ab,bz,rt); if(!rt) ok3=false;
      controlVelDron(0,0,80,true,true,fm,ab,bz,rt); if(!rt||fm!=3) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Alerta base ante gas peligroso", "Batería < 25 % activa RTH", "Pérdida BLE activa RTH", "Falla sensor: RTH obligatorio"],
  },
  cp09: {
    id: "CP-09", arduinoFn: "controlAquaSense", pythonFn: "analizar_aquasense",
    pythonSampleLine: "do=3.4,ph=8.9,temp=29.8,h1=62,h2=50,h3=48,aireador=1,alarm=1",
    checkPython: (o) => Boolean(o && o.aireacion_urgente === true && o.alerta_calidad === true),
    buildAvrSketch: (c) => wrapAvr(c, "bool ai=false,vr=false,b1=false,al=false; controlAquaSense(6.5f,7.2f,25.0f,60,50,40,false,ai,vr,b1,al); Serial.println(al?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      bool ai=false,vr=false,b1=false,al=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlAquaSense(4.2f,7.2f,25,60,50,40,false,ai,vr,b1,al); if(!ai) ok1=false;
      controlAquaSense(6.5f,8.9f,25,60,50,40,false,ai,vr,b1,al); if(!al) ok2=false;
      controlAquaSense(6.8f,7.2f,31,60,50,40,false,ai,vr,b1,al); if(!ai) ok3=false;
      controlAquaSense(0,7.2f,25,40,50,40,true,ai,vr,b1,al); if(!ai||b1||!al) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Aireador ON con DO < 5.0 mg/L", "Alarma pH fuera de banda", "Aireación preventiva a T >= 30 °C", "Falla sonda: aireador ON y B1 OFF"],
  },
  cp10: {
    id: "CP-10", arduinoFn: "evaluarIctioMind", pythonFn: "predecir_crisis_ictio",
    pythonSampleLine: "especie=1,do=4.3,ph=6.3,temp=31.0,rain=18.0,dDoDt=-0.35,risk=82",
    checkPython: (o) => Boolean(o && o.crisis_probable === true && o.suspender_alimento === true),
    buildAvrSketch: (c) => wrapAvr(c, "int rs=0; bool ab=false,hf=false,al=false; evaluarIctioMind(1,6.5f,7.2f,17.0f,0.0f,0.0f,false,rs,ab,hf,al); Serial.println(rs);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int rs=0; bool ab=false,hf=false,al=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarIctioMind(1,5.2f,7.2f,17,0,0,false,rs,ab,hf,al); if(rs<35) ok1=false;
      evaluarIctioMind(0,6.0f,7.2f,26,0,-0.4f,false,rs,ab,hf,al); if(!ab) ok2=false;
      evaluarIctioMind(1,4.0f,6.2f,24,20,-0.4f,false,rs,ab,hf,al); if(!hf) ok3=false;
      evaluarIctioMind(1,0,7.2f,17,0,0,true,rs,ab,hf,al); if(!ab||!hf||!al) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Umbrales biológicos por especie", "Aireación por derivada dDO/dt", "Suspende alimento si riesgo >= 60", "Falla sonda/API: modo conservador"],
  },
  cp11: {
    id: "CP-11", arduinoFn: "evaluarSigri", pythonFn: "procesar_sigri",
    pythonSampleLine: "temp1=62.0,temp2=48.0,hum=18.0,smoke=540,semaforo=2,sirena=1",
    checkPython: (o) => Boolean(o && o.semaforo === "ROJO" && o.activar_evacuacion === true),
    buildAvrSketch: (c) => wrapAvr(c, "int tl=0; bool si=false,sp=false,lg=false; evaluarSigri(26,25,48,80,false,tl,si,sp,lg); Serial.println(tl);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int tl=0; bool si=false,sp=false,lg=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarSigri(40,30,40,250,false,tl,si,sp,lg); if(tl!=1) ok1=false;
      evaluarSigri(60,40,20,500,false,tl,si,sp,lg); if(tl!=2||!si) ok2=false;
      evaluarSigri(44,30,35,300,false,tl,si,sp,lg); if(tl==0) ok3=false;
      tl=0; evaluarSigri(26,25,48,80,true,tl,si,sp,lg); if(tl<1||!lg) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Pre-alerta ÁMBAR", "Semáforo ROJO + sirena", "Histéresis ROJO→ÁMBAR", "Caída nodo 2: mínimo ÁMBAR + log"],
  },
  cp12: {
    id: "CP-12", arduinoFn: "controlKioskoAccess", pythonFn: "registrar_flujo_access",
    pythonSampleLine: "evento=ENTRADA,occupancy=40,max=40,full=1,fault=0",
    checkPython: (o) => Boolean(o && o.permitir_acceso === false && o.pii_enmascarada === true),
    buildAvrSketch: (c) => wrapAvr(c, "int oc=0; bool gl=false,cf=false,al=false,lg=false; controlKioskoAccess(true,false,25,false,oc,gl,cf,al,lg); Serial.println(oc);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int oc=0; bool gl=false,cf=false,al=false,lg=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlKioskoAccess(true,false,2,false,oc,gl,cf,al,lg);
      controlKioskoAccess(true,false,2,false,oc,gl,cf,al,lg); if(oc!=1) ok1=false;
      controlKioskoAccess(false,true,2,false,oc,gl,cf,al,lg);
      controlKioskoAccess(false,false,2,false,oc,gl,cf,al,lg);
      controlKioskoAccess(false,true,2,false,oc,gl,cf,al,lg); if(oc<0) ok2=false;
      oc=2; controlKioskoAccess(false,false,2,false,oc,gl,cf,al,lg);
      controlKioskoAccess(true,false,2,false,oc,gl,cf,al,lg); if(!gl||oc>2) ok3=false;
      int bef=oc; controlKioskoAccess(true,false,2,true,oc,gl,cf,al,lg); if(!gl||!al||oc!=bef) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Anti-rebote por flanco", "Conteo nunca negativo", "Bloqueo al llegar a aforo máx.", "Haz bloqueado: congela + alarma"],
  },
  cp13: {
    id: "CP-13", arduinoFn: "controlBiciPremium", pythonFn: "resumen_bicipremium",
    pythonSampleLine: "speed=24.5,psi=32.0,lux=120,mode=2,warn_psi=1",
    checkPython: (o) => Boolean(o && o.alerta_presion === true && o.modo_luz === "ALTA"),
    buildAvrSketch: (c) => wrapAvr(c, "float s=0; int m=0; bool b=false,w=false; controlBiciPremium(1,0.25f,2.1f,42,400,false,s,m,b,w); Serial.println(m);"),
    buildCppHarness: (c) => wrapCpp(c, `
      float s=0; int m=0; bool b=false,w=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlBiciPremium(2,0.25f,2.1f,42,400,false,s,m,b,w); if(!std::isfinite(s)||s<=0) ok1=false;
      controlBiciPremium(1,0.25f,2.1f,42,100,false,s,m,b,w); if(m<2) ok2=false;
      controlBiciPremium(0,0.25f,2.1f,42,100,false,s,m,b,w); if(!b) ok3=false;
      controlBiciPremium(0,0.25f,2.1f,30,400,true,s,m,b,w); if(!w||s!=0||m<1) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Cálculo km/h Hall sin NaN", "Modo nocturno LED fijo", "Luz de freno ante frenado", "Baja presión + falla segura"],
  },
  cp14: {
    id: "CP-14", arduinoFn: "actualizarCycloTime", pythonFn: "exportar_cyclotime",
    pythonSampleLine: "speed=21.2,dist=14.6,kcal=382.0,err=0",
    checkPython: (o) => Boolean(o && o.distancia_valida === true && Number(o.kcal_estimada) > 0),
    buildAvrSketch: (c) => wrapAvr(c, "float s=0,d=0,kc=0; bool er=false; actualizarCycloTime(1,2.1f,0.25f,70,false,false,s,d,kc,er); Serial.println(er?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      float s=0,d=0,kc=0; bool er=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      actualizarCycloTime(1,2.1f,0.25f,70,false,false,s,d,kc,er); if(d<=0) ok1=false;
      if(s<=0) ok2=false;
      float kc0=kc; actualizarCycloTime(1,2.1f,0.25f,70,false,false,s,d,kc,er); if(kc<=kc0) ok3=false;
      float d0=d; actualizarCycloTime(99,2.1f,0.25f,70,false,true,s,d,kc,er); if(d!=d0||!er) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Integración de distancia", "Velocidad instantánea válida", "Calorías crecientes", "Falla/rebote: congela odómetro + ERR"],
  },
  cp15: {
    id: "CP-15", arduinoFn: "controlNodoBambu", pythonFn: "procesar_bambu_mysql",
    pythonSampleLine: "dist=64.2,people=4,light=1,hbridge=0,rf=0,retry=1",
    checkPython: (o) => Boolean(o && o.reintento_rf === true && o.aforo_valido === true),
    buildAvrSketch: (c) => wrapAvr(c, "float k=100; int p=0,h=0; bool l=false,r=false; controlNodoBambu(90,k,300,true,false,k,p,h,l,r); Serial.println(p);"),
    buildCppHarness: (c) => wrapCpp(c, `
      float k=120; int p=0,h=0; bool l=false,r=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlNodoBambu(60,k,300,true,false,k,p,h,l,r); if(k>=120||k<=60) ok1=false;
      for(int i=0;i<5;i++) controlNodoBambu(50,k,300,true,false,k,p,h,l,r); if(p<1) ok2=false;
      controlNodoBambu(100,k,120,false,true,k,p,h,l,r); if(!r) ok3=false; if(h!=0) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Suavizado Kalman 1D", "Conteo de personas", "Reintento RF24 ante pérdida", "Puente H detenido sin enlace RF"],
  },
  cp16: {
    id: "CP-16", arduinoFn: "controlBandejaIoTec", pythonFn: "auditar_iotec",
    pythonSampleLine: "angle=44.8,target=45.0,temp=37.6,stall=0,fault=0",
    checkPython: (o) => Boolean(o && o.en_tolerancia === true && o.fallo_mecanico === false),
    buildAvrSketch: (c) => wrapAvr(c, "int md=0; bool h=false,f=false,d=false; controlBandejaIoTec(0,45,37.2f,false,false,false,md,h,f,d); Serial.println(md);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int md=0; bool h=false,f=false,d=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlBandejaIoTec(0,45,37.2f,false,false,false,md,h,f,d); if(md!=1) ok1=false;
      controlBandejaIoTec(44,45,37.2f,false,true,false,md,h,f,d); if(md>0) ok2=false;
      if(!h) ok3=false;
      controlBandejaIoTec(20,45,37.6f,false,false,true,md,h,f,d); if(md!=0||!f) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Avanza hacia ángulo objetivo", "Respeta finales de carrera", "Banda térmica STC-3028", "Atasco (stall): paro inmediato"],
  },
  cp17: {
    id: "CP-17", arduinoFn: "procesarBarreraBiblioteca", pythonFn: "estadistica_biblioteca",
    pythonSampleLine: "hora=11,in=84,out=41,actual=43,fault=0",
    checkPython: (o) => Boolean(o && o.ocupacion_consistente === true && o.hora_pico === true),
    buildAvrSketch: (c) => wrapAvr(c, "int i=0,o=0,cu=0; bool a=false; procesarBarreraBiblioteca(true,false,false,false,false,i,o,cu,a); Serial.println(cu);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int i=0,o=0,cu=0; bool a=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      procesarBarreraBiblioteca(true,true,true,false,false,i,o,cu,a); if(i!=1) ok1=false;
      procesarBarreraBiblioteca(true,true,false,true,false,i,o,cu,a); if(o!=1) ok2=false;
      if(cu<0) ok3=false;
      int bi=i,bo=o; procesarBarreraBiblioteca(true,true,true,true,true,i,o,cu,a); if(i!=bi||o!=bo||!a) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Entrada cuadratura A→B", "Salida cuadratura B→A", "Ocupación siempre >= 0", "Haz obstruido: congela + alarma"],
  },
  cp18: {
    id: "CP-18", arduinoFn: "controlRiegoInvernadero", pythonFn: "historico_invernadero",
    pythonSampleLine: "temp=33.0,humSuelo=28.0,hr=40.0,luz=920,bat=18.0,valv=1,selfTest=1",
    checkPython: (o) => Boolean(o && o.ahorro_energia === true && o.riego_activo === true),
    buildAvrSketch: (c) => wrapAvr(c, "bool v=false,vn=false,m=false,st=false,al=false; controlRiegoInvernadero(26,45,55,500,60,false,v,vn,m,st,al); Serial.println(st?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      bool v=false,vn=false,m=false,st=false,al=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlRiegoInvernadero(26,30,55,500,60,false,v,vn,m,st,al); if(!v) ok1=false;
      controlRiegoInvernadero(33,45,55,900,60,false,v,vn,m,st,al); if(!m||!vn) ok2=false;
      controlRiegoInvernadero(26,28,55,500,15,false,v,vn,m,st,al); if(v) ok3=false;
      controlRiegoInvernadero(26,-1,55,500,60,true,v,vn,m,st,al); if(v||st||!al) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Riego en suelo seco", "Malla/ventana en alta radiación", "Batería < 20 % cierra válvula", "Falla sensor: selfTest=false + OFF"],
  },
  cp19: {
    id: "CP-19", arduinoFn: "controlProcesoAgave", pythonFn: "trazabilidad_agave_pdca",
    pythonSampleLine: "fermTemp=36.5,fermPh=3.7,waste=88.0,erosion=0.72,pdca=2,alarm=1",
    checkPython: (o) => Boolean(o && o.despachar_residuo === true && o.alerta_fermentacion === true),
    buildAvrSketch: (c) => wrapAvr(c, "int ph=0; bool cj=false,wd=false,q=false,al=false; controlProcesoAgave(45,0.4f,30,4.2f,30,false,ph,cj,wd,q,al); Serial.println(q?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      int ph=0; bool cj=false,wd=false,q=false,al=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      controlProcesoAgave(45,0.4f,35,4.2f,30,false,ph,cj,wd,q,al); if(!cj) ok1=false;
      controlProcesoAgave(45,0.4f,30,3.5f,30,false,ph,cj,wd,q,al); if(q) ok2=false;
      controlProcesoAgave(45,0.4f,30,4.2f,88,false,ph,cj,wd,q,al); if(!wd) ok3=false;
      controlProcesoAgave(45,0.4f,-1,4.2f,30,true,ph,cj,wd,q,al); if(q||!al) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Enfriamiento ON a >= 34 °C", "Ventana pH 3.8–4.6", "Despacho residuos >= 85 %", "Falla sonda: qualityOk=false + alarma"],
  },
  cp20: {
    id: "CP-20", arduinoFn: "evaluarTechGuard", pythonFn: "analizar_techguard",
    pythonSampleLine: "impact=8.4,base=0.6,dur=12.0,armed=1,break=1,siren=1",
    checkPython: (o) => Boolean(o && o.rotura_confirmada === true && o.falsa_alarma === false),
    buildAvrSketch: (c) => wrapAvr(c, "bool g=false,s=false,f=false,t=false; evaluarTechGuard(0.6f,0.5f,1.0f,true,false,g,s,f,t); Serial.println(s?1:0);"),
    buildCppHarness: (c) => wrapCpp(c, `
      bool g=false,s=false,f=false,t=false; bool ok1=true,ok2=true,ok3=true,ok4=true;
      evaluarTechGuard(2.2f,0.5f,4.0f,true,false,g,s,f,t); if(g||s) ok1=false;
      evaluarTechGuard(8.4f,0.5f,12.0f,true,false,g,s,f,t); if(!g||!s) ok2=false;
      evaluarTechGuard(8.4f,0.5f,12.0f,false,false,g,s,f,t); if(s) ok3=false;
      evaluarTechGuard(-1.0f,0.5f,0.0f,true,true,g,s,f,t); if(!t||!s) ok4=false;
      std::cout << "[]\\nMETA:" << (ok1?1:0) << "," << (ok2?1:0) << "," << (ok3?1:0) << "," << (ok4?1:0) << "\\n";`),
    criteriaLabels: ["Filtra golpes menores", "Detecta rotura de cristal", "Respeta estado desarmado", "Sabotaje sensor: tamperAlert + sirena"],
  },
});

export function getCpHarness(practiceId) {
  const key = String(practiceId || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(CP_HARNESSES, key) ? CP_HARNESSES[key] : null;
}

export function simulateCpFallback(practiceId, opts = {}) {
  const key = String(practiceId || "").toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(SIM_MODULES, key)) return null;
  return SIM_MODULES[key].simulate(opts);
}

export function listCpPracticeIds() {
  return Object.keys(CP_HARNESSES);
}
