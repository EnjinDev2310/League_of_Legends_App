# Ruta de Trabajo — League of Legends App


# Repo en: http://github.com/EnjinDev2310/League_of_Legends_App

## API: Data Dragon (DDragon)

API pública y estática de Riot. **No necesita API key.**

### Endpoints base

```
BASE: https://ddragon.leagueoflegends.com
CDN:  https://ddragon.leagueoflegends.com/cdn/{version}
```

### Endpoints a usar

```typescript
// 1. Resolver la última versión del parche
GET https://ddragon.leagueoflegends.com/api/versions.json
// → string[], el primer elemento es la más reciente (ej: "15.16.1")

// 2. Lista de todos los campeones (resumen)
GET https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/champion.json
// → { data: { [championId]: { id, key, name, title, blurb, info, tags, stats, image } } }

// 3. Data completa de UN campeón (lore, skins, skills, tips)
GET https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/champion/{championId}.json
// → { data: { [championId]: { id, name, title, lore, blurb, skins, spells, passive, ... } } }
```

### Assets (imágenes)

```typescript
// Icono del campeón (square, ~120px)
`${CDN}/img/champion/${championId}.png`
// Ej: https://ddragon.leagueoflegends.com/cdn/15.16.1/img/champion/Aatrox.png

// Splash art del campeón (full HD, pesado)
`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championId}_${skinNum}.jpg`
// Ej: https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Aatrox_0.jpg

// Loading screen (semi-HD)
`https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${championId}_${skinNum}.jpg`
```

**Nota sobre skinNum:** `skinNum` viene de `champion/{id}.json → skins[].num`. Arranca en `0` (la skin default).

---

## Edge Cases

- **Wukong** → internamente se llama `MonkeyKing`. La key es numérica, pero el `id` del champion.json es `MonkeyKing`. Siempre usar el `id` que viene en la API, nunca hardcodear.
- **Skins sin nombre** → algunas skins tienen `name = "default"`. Ocultarlas o mostrar "Skin por defecto".
- **Campeones nuevos** → pueden aparecer en champion.json sin previo aviso. El código debe tolerar campos nuevos sin romperse.
