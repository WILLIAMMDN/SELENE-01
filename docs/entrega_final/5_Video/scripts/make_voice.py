"""Spanish voice-over and timed English captions for SELENE-01."""
import asyncio
import json
from pathlib import Path
import edge_tts

BASE = Path(__file__).resolve().parent
OUT = BASE / 'voice'
OUT.mkdir(exist_ok=True)

# start, Spanish voice, English subtitle
LINES = [
 (0.8, 'Hay preguntas que no se responden mirando la Luna desde lejos.', 'Some questions cannot be answered by looking at the Moon from afar.'),
 (9.0, '¿Cómo investigar sus polos? ¿Qué instrumento llevarías? ¿Y qué estarías dispuesto a sacrificar?', 'How would you investigate its poles? Which instrument would you take, and what would you sacrifice?'),
 (19.0, 'En SELENE cero uno, esa decisión se convierte en un viaje.', 'In SELENE-01, that decision becomes a journey.'),
 (27.0, 'En el campus Artemisa recorres un mundo tridimensional y recibes tu misión junto a TARS.', 'At the Artemisa campus, you explore a 3D world and receive your mission alongside TARS.'),
 (37.0, 'La pregunta científica guía todo: cartografiar, analizar minerales o estudiar señales que aún necesitan comprobarse.', 'The scientific question guides everything: map terrain, analyze minerals, or study signals that still need verification.'),
 (48.0, 'En el hangar construyes ODYSSEY, un orbitador no tripulado, pieza por pieza.', 'In the hangar, you build ODYSSEY, an uncrewed orbiter, piece by piece.'),
 (58.0, 'La cámara, el espectrómetro y el radar producen datos distintos. Ninguno responde todas las preguntas por sí solo.', 'The camera, spectrometer, and radar provide different data. None can answer every question alone.'),
 (70.0, 'Cada elección afecta la masa, la energía, los datos y el presupuesto. También define tu órbita y el lanzador.', 'Every choice affects mass, power, data, and budget. It also shapes your orbit and launcher.'),
 (82.0, 'Si el diseño no es viable, debes corregirlo. Aprender también es volver a intentar.', 'If a design is not viable, you must correct it. Learning also means trying again.'),
 (92.0, 'Entonces llega la cuenta regresiva. La nave parte de la Tierra hacia la órbita lunar.', 'Then the countdown begins. The spacecraft leaves Earth for lunar orbit.'),
 (102.0, 'En vuelo eliges cuándo observar, cuándo transmitir y cuándo reservar batería. Tus decisiones tienen consecuencias.', 'In flight, you choose when to observe, transmit, or save power. Your decisions have consequences.'),
 (114.0, 'El informe explica lo que lograste, y también los límites de la evidencia.', 'The report explains what you achieved and the limits of the evidence.'),
 (124.0, 'En un ejercicio de campo separado exploras la base lunar, el rover y la experiencia EVA.', 'In a separate field exercise, you explore the lunar base, rover, and EVA experience.'),
 (136.0, 'En Marte recorres el Sector Ares y contemplas el terreno desde otra perspectiva.', 'On Mars, you explore Sector Ares and see the terrain from another perspective.'),
 (146.0, 'Detrás de cada escena hay geometría real: vértices, aristas y normales que dan forma a los modelos.', 'Behind every scene is real geometry: vertices, edges, and normals that shape the models.'),
 (157.0, 'Las transformaciones mueven, giran y escalan los objetos. La cámara cambia la forma de mirar.', 'Transforms move, rotate, and scale objects. The camera changes how we see them.'),
 (167.0, 'La animación de TARS y la luz hacen que ese mundo responda y se sienta vivo.', 'TARS animation and lighting make the world respond and feel alive.'),
 (173.0, 'SELENE cero uno. Diseña la misión. Descubre qué puedes demostrar.', 'SELENE-01. Design the mission. Discover what you can prove.'),
]

def tc(seconds):
    ms = round(seconds * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

async def make(index, start, es, en):
    path = OUT / f'voice_{index:02}.mp3'
    words=[]
    speaker=edge_tts.Communicate(es,'es-PE-AlexNeural',rate='-3%',pitch='-7Hz',boundary='WordBoundary')
    with path.open('wb') as audio:
        async for chunk in speaker.stream():
            if chunk['type']=='audio':
                audio.write(chunk['data'])
            elif chunk['type']=='WordBoundary':
                words.append((chunk['offset']+chunk['duration'])/10_000_000)
    duration=(max(words) if words else 0)+0.25
    return {'index':index,'start':start,'duration':duration,'end':start+duration,'es':es,'en':en,'file':str(path)}

async def main():
    results=[]
    for i,(start,es,en) in enumerate(LINES):
        result=await make(i,start,es,en)
        results.append(result)
        next_start=LINES[i+1][0] if i+1<len(LINES) else 180
        print(i,round(start,1),round(result['duration'],2),'gap',round(next_start-result['end'],2),flush=True)
    (OUT/'timeline.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    (OUT/'English.srt').write_text(''.join(f"{i+1}\n{tc(x['start'])} --> {tc(min(x['end']+.2,180))}\n{x['en']}\n\n" for i,x in enumerate(results)),encoding='utf-8')
    (OUT/'Narration_Espanol.txt').write_text('\n\n'.join(x['es'] for x in results),encoding='utf-8')

if __name__ == '__main__':
    asyncio.run(main())
