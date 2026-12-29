import PushPin from "@mui/icons-material/PushPin";
import SearchOff from "@mui/icons-material/SearchOff";
import { Box, Grid, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useVirtualizer } from "@tanstack/react-virtual";
import { memo, useMemo, useRef, useState } from "react";
import { MONO_FONT } from "../../../shared/constants/typography";
import { useShipsQuery } from "../../tracking/hooks/useShipsQuery";
import { FleetStatsStrip } from "../components/FleetStatsStrip";
import ShipCard from "../components/ShipCard";
import ShipFiltersBar from "../components/ShipFiltersBar";
import { useWatchlist } from "../context/WatchlistContext";
import { BASE_SHIPS } from "../data/shipFleet";
import type { Ship } from "../types/Ship";
import {
  DEFAULT_FILTERS,
  filterShips,
  getUniqueOperators,
  getUniqueTypes,
  sortShips,
  type ShipFilters,
  type SortDirection,
  type SortField,
} from "../utils/shipFilters";

function ShipListPage() {
  const { data: shipsResponse } = useShipsQuery();
  const [filters, setFilters] = useState<ShipFilters>(DEFAULT_FILTERS);
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [trackedOnly, setTrackedOnly] = useState(false);
  const { trackedIds, trackedCount } = useWatchlist();

  const theme = useTheme();
  const isLg = useMediaQuery(theme.breakpoints.up("lg"));
  const isMd = useMediaQuery(theme.breakpoints.up("md"));
  const isSm = useMediaQuery(theme.breakpoints.up("sm"));
  const columns = isLg ? 4 : isMd ? 3 : isSm ? 2 : 1;

  const parentRef = useRef<HTMLDivElement>(null);

  const allShips = useMemo(() => {
    return shipsResponse?.ships && shipsResponse.ships.length > 0
      ? shipsResponse.ships
      : BASE_SHIPS;
  }, [shipsResponse]);

  const operators = useMemo(() => getUniqueOperators(allShips), [allShips]);
  const shipTypes = useMemo(() => getUniqueTypes(allShips), [allShips]);

  const underwayCount = useMemo(
    () => allShips.filter((s) => s.speed_kts >= 0.5).length,
    [allShips]
  );
  const avgSpeed = useMemo(
    () =>
      allShips.length > 0
        ? Math.round(
            (allShips.reduce((sum, s) => sum + s.speed_kts, 0) / allShips.length) * 10
          ) / 10
        : 0,
    [allShips]
  );

  const trackedSet = useMemo(() => new Set(trackedIds), [trackedIds]);

  const displayedShips = useMemo(() => {
    let filtered = filterShips(allShips, filters);
    if (trackedOnly) {
      filtered = filtered.filter((s) => trackedSet.has(s.id));
    }
    return sortShips(filtered, sortField, sortDirection);
  }, [allShips, filters, sortField, sortDirection, trackedOnly, trackedSet]);

  const shipRows = useMemo(() => {
    const rows: Ship[][] = [];
    for (let i = 0; i < displayedShips.length; i += columns) {
      rows.push(displayedShips.slice(i, i + columns));
    }
    return rows;
  }, [displayedShips, columns]);

  const rowVirtualizer = useVirtualizer({
    count: shipRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 280,
    overscan: 2,
  });

  return (
    <Box
      ref={parentRef}
      sx={{
        height: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        bgcolor: "#0b1014",
        backgroundImage:
          "linear-gradient(rgba(34,211,238,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.025) 1px, transparent 1px)",
        backgroundSize: "44px 44px",
      }}
    >
      <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, md: 4 }, py: 3.5 }}>
        <Box
          sx={{
            mb: 2.5,
            pb: 2,
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
            <Typography
              sx={{
                fontFamily: MONO_FONT,
                fontSize: "0.62rem",
                letterSpacing: "0.22em",
                color: "#22d3ee",
              }}
            >
              {"// FLEET REGISTRY"}
            </Typography>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: "#22c55e",
                boxShadow: "0 0 6px rgba(34,197,94,0.9)",
                animation: "registry-blink 2s ease-in-out infinite",
                "@keyframes registry-blink": {
                  "0%, 100%": { opacity: 1 },
                  "50%": { opacity: 0.3 },
                },
              }}
            />
            <Typography
              sx={{
                fontFamily: MONO_FONT,
                fontSize: "0.62rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.4)",
              }}
            >
              LIVE
            </Typography>
          </Stack>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.01em",
              color: "rgba(255,255,255,0.94)",
            }}
          >
            Vessel Registry
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.5)", mt: 0.25 }}>
            All vessels currently reporting across monitored waters
          </Typography>
        </Box>

        <FleetStatsStrip
          totalVessels={allShips.length}
          underwayCount={underwayCount}
          avgSpeed={avgSpeed}
          operatorCount={operators.length}
          activeCount={displayedShips.length}
          trackedCount={trackedCount}
          trackedOnly={trackedOnly}
          onToggleTrackedOnly={() => setTrackedOnly((v) => !v)}
        />

        <ShipFiltersBar
          filters={filters}
          onFiltersChange={setFilters}
          sortField={sortField}
          sortDirection={sortDirection}
          onSortFieldChange={setSortField}
          onSortDirectionChange={setSortDirection}
          operators={operators}
          shipTypes={shipTypes}
          resultCount={displayedShips.length}
          totalCount={allShips.length}
        />

        {displayedShips.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              borderRadius: 1.5,
              border: "1px dashed rgba(255,255,255,0.14)",
              bgcolor: "rgba(17,23,28,0.5)",
            }}
          >
            {trackedOnly && trackedCount === 0 ? (
              <>
                <PushPin sx={{ fontSize: 42, color: "rgba(34,211,238,0.4)", mb: 1.5 }} />
                <Typography
                  sx={{
                    fontFamily: MONO_FONT,
                    letterSpacing: "0.1em",
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  NO TRACKED VESSELS
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.45)", mt: 0.5 }}>
                  Pin a vessel from its card to build your tracked fleet
                </Typography>
              </>
            ) : (
              <>
                <SearchOff sx={{ fontSize: 42, color: "rgba(255,255,255,0.3)", mb: 1.5 }} />
                <Typography
                  sx={{
                    fontFamily: MONO_FONT,
                    letterSpacing: "0.1em",
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  NO CONTACTS MATCH QUERY
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.45)", mt: 0.5 }}>
                  Try adjusting search or filter criteria
                </Typography>
              </>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = shipRows[virtualRow.index];
              if (!row) return null;

              return (
                <Box
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${virtualRow.start}px)`,
                    pb: 2,
                  }}
                >
                  <Grid container spacing={2}>
                    {row.map((ship) => (
                      <Grid key={ship.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                        <ShipCard ship={ship} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              );
            })}
          </Box>
        )}

        <Typography
          sx={{
            mt: 3,
            textAlign: "center",
            fontFamily: MONO_FONT,
            fontSize: "0.58rem",
            letterSpacing: "0.18em",
            color: "rgba(255,255,255,0.25)",
          }}
        >
          LANGARNAMA REGISTRY · END OF MANIFEST
        </Typography>
      </Box>
    </Box>
  );
}

export default memo(ShipListPage);
