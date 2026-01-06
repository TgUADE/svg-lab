import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  TouchableOpacity,
} from "react-native";
import Svg, { G, Path, Text as SvgText, Rect } from "react-native-svg";

// Ajustá el import según dónde lo tengas:
import { paredesSVGContent, getMachineSVG } from "../svg/machineSVGs";

type ViewBox = { minX: number; minY: number; width: number; height: number };

function parseViewBox(viewBox: string): ViewBox {
  const parts = viewBox
    .trim()
    .split(/\s+|,/)
    .map((n) => Number(n));

  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) {
    // fallback seguro
    return { minX: 0, minY: 0, width: 100, height: 100 };
  }

  const [minX, minY, width, height] = parts;
  return { minX, minY, width, height };
}

/**
 * Posiciona una máquina usando su viewBox.
 * - positionX/positionY: coordenada del PLANO (mismo sistema que paredes)
 * - targetWidth: ancho deseado en unidades del plano (ajustable)
 * - anchor: "center" (recomendado) o "topleft"
 */
function getMachineTransform(params: {
  positionX: number;
  positionY: number;
  viewBox: string;
  targetWidth: number;
  anchor?: "center" | "topleft";
}) {
  const {
    positionX,
    positionY,
    viewBox,
    targetWidth,
    anchor = "center",
  } = params;

  const vb = parseViewBox(viewBox);
  const scale = targetWidth / vb.width;

  const renderedW = vb.width * scale;
  const renderedH = vb.height * scale;

  const x = anchor === "center" ? positionX - renderedW / 2 : positionX;
  const y = anchor === "center" ? positionY - renderedH / 2 : positionY;

  // Orden importante: se aplica de derecha a izquierda
  // 1) translate(-minX,-minY) para normalizar viewBox
  // 2) scale
  // 3) translate(x,y) al plano
  const transform = `translate(${x} ${y}) scale(${scale}) translate(${-vb.minX} ${-vb.minY})`;

  return { transform, scale, renderedW, renderedH, vb };
}

type MachineStatus = "activa" | "mantenimiento" | "inactiva";

type Machine = {
  id: string;
  name: string;
  status: MachineStatus;
  position_x: number;
  position_y: number;
  container_x?: number;
  container_y?: number;
  svg_id?: string;
  is_active: boolean;
};

type ParsedPath = {
  d: string;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  strokeOpacity?: number;
};

function extractPaths(svgContent: string): ParsedPath[] {
  const results: ParsedPath[] = [];
  const pathRegex = /<path\b([^>]*)\/>/g;
  let match: RegExpExecArray | null;

  while ((match = pathRegex.exec(svgContent)) !== null) {
    const attrs = match[1];
    const d = attrs.match(/\bd="([^"]+)"/)?.[1];
    if (!d) continue;

    const stroke = attrs.match(/\bstroke="([^"]+)"/)?.[1];
    const fill = attrs.match(/\bfill="([^"]+)"/)?.[1];
    const strokeOpacityRaw = attrs.match(/\bstroke-opacity="([^"]+)"/)?.[1];
    const strokeWidthRaw = attrs.match(/\bstroke-width="([^"]+)"/)?.[1];

    results.push({
      d,
      stroke,
      fill,
      strokeOpacity: strokeOpacityRaw ? Number(strokeOpacityRaw) : undefined,
      strokeWidth: strokeWidthRaw ? Number(strokeWidthRaw) : undefined,
    });
  }

  return results;
}

function SvgFromContent({
  content,
  colorOverride,
}: {
  content: string;
  colorOverride?: string;
}) {
  const paths = useMemo(() => extractPaths(content), [content]);

  return (
    <>
      {paths.map((p, idx) => (
        <Path
          key={idx}
          d={p.d}
          stroke={colorOverride ?? p.stroke ?? "black"}
          fill={colorOverride ?? p.fill ?? "none"}
          strokeWidth={p.strokeWidth ?? 5}
          strokeOpacity={p.strokeOpacity ?? 1}
        />
      ))}
    </>
  );
}

function getStatusColor(status: MachineStatus) {
  switch (status) {
    case "activa":
      return "#10B981";
    case "mantenimiento":
      return "#F59E0B";
    case "inactiva":
    default:
      return "#6B7280";
  }
}

// Replica del “colorizeSVG” web pero aplicado en RN (override de stroke/fill)
function machineColor(machineSvg: string, color: string) {
  // En RN estamos parseando el path, así que no hace falta reemplazar strings.
  // Lo dejamos por compatibilidad por si después querés extenderlo.
  return { svg: machineSvg, color };
}

export default function SvgTestScreen() {
  const canvasW = 3034;
  const canvasH = 2851;
  const SCALE = 0.24;

  // Estado para el modal
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);

  // 🔥 Datos precargados (ejemplo). Reemplazá posiciones por las tuyas.
  // Importante: para que “se vean todas como la imagen”, cada una necesita position_x/position_y distintas.
  const machines: Machine[] = useMemo(
    () => [
      {
        id: "1",
        name: "UMS 16 I",
        status: "inactiva",
        position_x: 650,
        position_y: 250,
        container_x: 620,
        container_y: 520,
        is_active: true,
        svg_id: "ums16I",
      },
      {
        id: "2",
        name: "UMS 24 IV",
        status: "inactiva",
        position_x: 1050,
        position_y: 260,
        container_x: 1020,
        container_y: 520,
        is_active: true,
        svg_id: "ums24IV",
      },
      {
        id: "3",
        name: "UMS 24 III",
        status: "inactiva",
        position_x: 1450,
        position_y: 260,
        container_x: 1420,
        container_y: 520,
        is_active: true,
        svg_id: "ums24III",
      },
      {
        id: "4",
        name: "UMS 24 I",
        status: "inactiva",
        position_x: 1950,
        position_y: 260,
        container_x: 1920,
        container_y: 520,
        is_active: true,
        svg_id: "ums24I",
      },
      {
        id: "5",
        name: "UMS 24 II",
        status: "inactiva",
        position_x: 2350,
        position_y: 260,
        container_x: 2320,
        container_y: 520,
        is_active: true,
        svg_id: "ums24II",
      },
      {
        id: "6",
        name: "UMS 16 II",
        status: "inactiva",
        position_x: 2750,
        position_y: 260,
        container_x: 2720,
        container_y: 520,
        is_active: true,
        svg_id: "ums16II",
      },

      {
        id: "7",
        name: "PLASMATIC I",
        status: "inactiva",
        position_x: 900,
        position_y: 1100,
        container_x: 820,
        container_y: 1350,
        is_active: true,
        svg_id: "plasmaticI",
      },
      {
        id: "8",
        name: "PLASMATIC II",
        status: "inactiva",
        position_x: 1200,
        position_y: 1100,
        container_x: 1120,
        container_y: 1350,
        is_active: true,
        svg_id: "plasmaticII",
      },
      {
        id: "9",
        name: "KBB 400",
        status: "inactiva",
        position_x: 1600,
        position_y: 1120,
        container_x: 1560,
        container_y: 1350,
        is_active: true,
        svg_id: "kbb400",
      },

      {
        id: "10",
        name: "VB 250",
        status: "inactiva",
        position_x: 800,
        position_y: 1850,
        container_x: 740,
        container_y: 2130,
        is_active: true,
        svg_id: "vb250",
      },
      {
        id: "11",
        name: "KEB 8",
        status: "inactiva",
        position_x: 1200,
        position_y: 1850,
        container_x: 1140,
        container_y: 2130,
        is_active: true,
        svg_id: "keb8",
      },
      {
        id: "12",
        name: "VB 63",
        status: "inactiva",
        position_x: 1600,
        position_y: 1850,
        container_x: 1540,
        container_y: 2130,
        is_active: true,
        svg_id: "vb63",
      },

      {
        id: "13",
        name: "MSK",
        status: "inactiva",
        position_x: 2300,
        position_y: 1100,
        container_x: 2250,
        container_y: 1350,
        is_active: true,
        svg_id: "msk",
      },
      {
        id: "14",
        name: "DPC 123",
        status: "inactiva",
        position_x: 2400,
        position_y: 1450,
        container_x: 2350,
        container_y: 1700,
        is_active: true,
        svg_id: "dpc123",
      },
      {
        id: "15",
        name: "DPC 223",
        status: "inactiva",
        position_x: 2400,
        position_y: 1650,
        container_x: 2350,
        container_y: 1900,
        is_active: true,
        svg_id: "dpc223",
      },

      {
        id: "16",
        name: "H 111",
        status: "inactiva",
        position_x: 2300,
        position_y: 2150,
        container_x: 2250,
        container_y: 2400,
        is_active: true,
        svg_id: "h111",
      },
      {
        id: "17",
        name: "PB 35",
        status: "inactiva",
        position_x: 2500,
        position_y: 2150,
        container_x: 2450,
        container_y: 2400,
        is_active: true,
        svg_id: "pb35",
      },

      {
        id: "18",
        name: "UMS 32S",
        status: "inactiva",
        position_x: 1200,
        position_y: 2500,
        container_x: 1120,
        container_y: 2650,
        is_active: true,
        svg_id: "ums32S",
      },
      {
        id: "19",
        name: "ENGEL",
        status: "inactiva",
        position_x: 1600,
        position_y: 2470,
        container_x: 1540,
        container_y: 2650,
        is_active: true,
        svg_id: "engel",
      },
      {
        id: "20",
        name: "VK1 30",
        status: "inactiva",
        position_x: 2000,
        position_y: 2470,
        container_x: 1940,
        container_y: 2650,
        is_active: true,
        svg_id: "vk130",
      },

      {
        id: "21",
        name: "FBZ 1000",
        status: "inactiva",
        position_x: 2600,
        position_y: 2570,
        container_x: 2540,
        container_y: 2700,
        is_active: true,
        svg_id: "fbz1000",
      },
      {
        id: "22",
        name: "EBA",
        status: "inactiva",
        position_x: 2850,
        position_y: 2550,
        container_x: 2790,
        container_y: 2700,
        is_active: true,
        svg_id: "eba",
      },
    ],
    []
  );
  const MACHINE_OFFSETS: Record<string, { dx: number; dy: number }> = {
    ums16I: { dx: -20, dy: 50 },
    ums24IV: { dx: 15, dy: -30 },
    ums24III: { dx: -20, dy: 10 },
    ums24I: { dx: 15, dy: -30 },
    ums24II: { dx: -20, dy: 10 },
    ums16II: { dx: 15, dy: -30 },
    plasmaticI: { dx: -20, dy: 10 },
    plasmaticII: { dx: 15, dy: -30 },
    kbb400: { dx: -20, dy: 10 },
    vb250: { dx: 15, dy: -30 },
  };

  return (
    <View style={styles.root}>
      <ScrollView
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
      >
        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          <View style={styles.wrapper}>
            <Svg
              width={canvasW * SCALE}
              height={canvasH * SCALE}
              viewBox={`0 0 ${canvasW} ${canvasH}`}
            >
              <G>
                {/* Paredes */}
                <SvgFromContent content={paredesSVGContent} />

                {/* Máquinas */}
                {machines.map((m) => {
                  if (!m.is_active) return null;

                  const color = getStatusColor(m.status);
                  const machineSvg = getMachineSVG(m.svg_id || m.id);
                  const key = m.svg_id ?? m.id; // en tu caso ahora svg_id es "ums16I", etc.
                  const { dx, dy } = MACHINE_OFFSETS[key] ?? { dx: 0, dy: 0 };

                  const positionX = m.position_x + dx;
                  const positionY = m.position_y + dy;

                  if (!machineSvg) return null;

                  const { color: overrideColor } = machineColor(
                    machineSvg.content,
                    color
                  );

                  // Ajustá este número hasta que te quede igual al web.
                  // Es "ancho de máquina" en unidades del plano (mismo sistema que paredes).
                  const TARGET_MACHINE_WIDTH = 320;

                  const { transform, renderedH, renderedW } =
                    getMachineTransform({
                      positionX,
                      positionY,
                      viewBox: machineSvg.viewBox,
                      targetWidth: TARGET_MACHINE_WIDTH,
                      anchor: "center", // si tus position_x/y son top-left, poné "topleft"
                    });

                  return (
                    <G key={m.id}>
                      <G transform={transform}>
                        <SvgFromContent
                          content={machineSvg.content}
                          colorOverride={overrideColor}
                        />
                      </G>
                      {/* Área invisible para capturar toques */}
                      <Rect
                        x={positionX - renderedW / 2}
                        y={positionY - renderedH / 2}
                        width={renderedW}
                        height={renderedH}
                        fill="transparent"
                        onPress={() => setSelectedMachine(m)}
                      />
                      {/* Nombre de la máquina debajo del SVG */}
                      <SvgText
                        x={positionX}
                        y={positionY + renderedH / 2 + 30}
                        fontSize="28"
                        fill="#333333"
                        textAnchor="middle"
                        fontWeight="600"
                      >
                        {m.name}
                      </SvgText>
                    </G>
                  );
                })}
              </G>
            </Svg>
          </View>
        </ScrollView>
      </ScrollView>

      {/* Modal para mostrar información de la máquina */}
      <Modal
        visible={selectedMachine !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMachine(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedMachine(null)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Información de la Máquina</Text>
            <Text style={styles.modalMachineName}>{selectedMachine?.name}</Text>
            <Text style={styles.modalStatus}>
              Estado:{" "}
              <Text
                style={[
                  styles.modalStatusText,
                  {
                    color: getStatusColor(
                      selectedMachine?.status || "inactiva"
                    ),
                  },
                ]}
              >
                {selectedMachine?.status === "activa"
                  ? "Activa"
                  : selectedMachine?.status === "mantenimiento"
                  ? "Mantenimiento"
                  : "Inactiva"}
              </Text>
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setSelectedMachine(null)}
            >
              <Text style={styles.modalButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  wrapper: { flex: 1 },
  hint: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  hintText: {
    backgroundColor: "rgba(0,0,0,0.65)",
    color: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    fontSize: 14,
    overflow: "hidden",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 30,
    minWidth: 300,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666666",
    marginBottom: 15,
  },
  modalMachineName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 20,
  },
  modalStatus: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 25,
  },
  modalStatusText: {
    fontWeight: "bold",
  },
  modalButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 120,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
