import Anchor from "@mui/icons-material/Anchor";
import Explore from "@mui/icons-material/Explore";
import { Box, Button, CircularProgress, Fade, Stack, Typography } from "@mui/material";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLiveShipEngine } from "../../tracking/context/LiveShipContext";
import {
  useShipDetailQuery,
  useShipTrackQuery,
} from "../../tracking/hooks/useShipsQuery";
import {
  VesselHeroHeader,
  VesselPositionCard,
  VesselSpecsCard,
  VesselTelemetryGrid,
} from "../components/VesselDetailSections";
import { useWatchlist } from "../context/WatchlistContext";
import { BASE_SHIPS } from "../data/shipFleet";

const PAGE_MUTED = "rgba(255,255,255,0.55)";
const PAGE_TEXT = "rgba(255,255,255,0.92)";

export default function ShipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isTracked, toggleTracked } = useWatchlist();
  const { getShipById } = useLiveShipEngine();

  const {
    data: remoteDetail,
    isLoading: isLoadingDetail,
    isRefetching: isRefetchingDetail,
    refetch: refetchDetail,
  } = useShipDetailQuery(id);

  const { data: trackData, isLoading: isLoadingTrack } = useShipTrackQuery(id);

  const ship = useMemo(() => {
    if (!id) return null;
    const live = getShipById(id);
    if (live && remoteDetail) {
      return {
        ...remoteDetail,
        lat: live.lat,
        lon: live.lon,
        heading_deg: live.heading_deg,
      };
    }
    if (remoteDetail) return remoteDetail;
    if (live) return live;
    return BASE_SHIPS.find((s) => s.id === id || s.mmsi === id) ?? null;
  }, [id, remoteDetail, getShipById]);

  if (!ship && isLoadingDetail) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <CircularProgress size={36} sx={{ color: "primary.main" }} />
        <Typography variant="body2" sx={{ color: PAGE_MUTED }}>
          Loading vessel telemetry...
        </Typography>
      </Box>
    );
  }

  if (!ship) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <Typography variant="h6" color="text.secondary">
          Vessel not found
        </Typography>
        <Button variant="outlined" onClick={() => navigate("/ship")}>
          Back to Fleet
        </Button>
      </Box>
    );
  }

  const waypoints =
    trackData?.points && trackData.points.length > 0
      ? trackData.points
      : ship.path || [];

  return (
    <Box
      sx={{
        height: "100%",
        overflow: "auto",
        bgcolor: "background.default",
      }}
    >
      <VesselHeroHeader
        ship={ship}
        tracked={isTracked(ship.id)}
        isRefetching={isRefetchingDetail}
        onBack={() => navigate("/ship")}
        onRefresh={() => refetchDetail()}
        onToggleTrack={() => toggleTracked(ship.id, ship.name)}
      />

      <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 2, md: 4 }, py: 4 }}>
        <Fade in timeout={700}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ sm: "center" }}
            justifyContent="space-between"
            mb={3}
          >
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: "#1d1f20",
                border: "1px solid rgba(255,255,255,0.08)",
                flex: 1,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                <Anchor sx={{ color: "primary.main", fontSize: 20 }} />
                <Typography variant="overline" sx={{ color: PAGE_MUTED }}>
                  Voyage
                </Typography>
              </Stack>
              <Typography variant="h6" fontWeight={700} sx={{ color: PAGE_TEXT }}>
                {ship.origin_port} → {ship.destination_port}
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Explore />}
              onClick={() => navigate(`/?select=${ship.id}`)}
              sx={{ py: 1.25, px: 3, fontWeight: 600, flexShrink: 0 }}
            >
              View on Map
            </Button>
          </Stack>
        </Fade>

        <VesselTelemetryGrid ship={ship} />
        <VesselPositionCard
          ship={ship}
          waypoints={waypoints}
          isLoadingTrack={isLoadingTrack}
        />
        <VesselSpecsCard ship={ship} />
      </Box>
    </Box>
  );
}
