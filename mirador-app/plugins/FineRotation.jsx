
import { getViewer, getWindowConfig, updateViewport } from "mirador";
import Paper from "@mui/material/Paper";
import Slider from "@mui/material/Slider";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

function FineRotation({
    viewer,
    windowId,
    viewConfig,
    updateViewport,
    enabled
}) {
    if (!viewer || !enabled) return null;

    const normalize = value =>
        ((value + 180) % 360 + 360) % 360 - 180;

    const rotation = viewConfig.rotation ?? 0;
    const direction = viewConfig.flip ? -1 : 1;
    const angle = normalize(rotation * direction);

    const setAngle = value => {
        updateViewport(windowId, {
            rotation: ((value * direction) % 360 + 360) % 360
        });
    };

    return (
        <Paper
            elevation={4}
            onPointerDown={event => event.stopPropagation()}
            onDoubleClick={event => event.stopPropagation()}
sx={{
    position: "absolute",
    bottom: 12,
    right: 0,
    zIndex: 999,
    padding: "8px 12px",
    borderRadius: 3,
    width: 200,
    maxWidth: "90%",
    boxSizing: "border-box"
}}
        >
            <Typography
                variant="caption"
                sx={{ display: "block", textAlign: "center" }}
            >
                Fine rotation: {Math.round(angle)}°
            </Typography>

            <Slider
                aria-label="Fine rotation"
                min={-180}
                max={180}
                step={1}
                value={angle}
                onChange={(_, value) => setAngle(value)}
                size="small"
            />

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between"
                }}
            >
                <Button
                    size="small"
                    onClick={() => setAngle(angle - 1)}
                >
                    −1°
                </Button>

                <Button
                    size="small"
                    onClick={() => setAngle(0)}
                >
                    Reset
                </Button>

                <Button
                    size="small"
                    onClick={() => setAngle(angle + 1)}
                >
                    +1°
                </Button>
            </Box>
        </Paper>
    );
}

export const fineRotationPlugin = {
    component: FineRotation,

    mapDispatchToProps: {
        updateViewport
    },

    mapStateToProps: (state, { windowId }) => ({
        viewConfig: getViewer(state, { windowId }) || {},
        enabled: Boolean(
            getWindowConfig(state, { windowId }).imageToolsEnabled
        )
    }),

    mode: "add",
    target: "OpenSeadragonViewer"
};
