import causticImg from '../assets/images/gallery_caustic_glass_optics_1796960069827.jpg';
import benchImg from '../assets/images/gallery_developer_split_desk_1796960070952.jpg';
import waferImg from '../assets/images/gallery_gpu_matrix_wafer_1796960071238.jpg';
import oscilloscopeImg from '../assets/images/gallery_kernel_oscilloscope_bench_1796960069584.jpg';
import wireframeImg from '../assets/images/gallery_shader_wireframe_sculpture_1796960069120.jpg';
import latticeImg from '../assets/images/gallery_spatial_node_lattice_1796960073054.jpg';
import storageNodeImg from '../assets/images/project_distributed_kv_1796879879377.jpg';
import anechoicImg from '../assets/images/slider_acoustic_anechoic_chamber_1797088153174.jpg';
import fluidSimImg from '../assets/images/slider_fluid_simulation_render_1797088154593.jpg';
import lidarTerrainImg from '../assets/images/slider_lidar_pointcloud_terrain_1797088153547.jpg';
import mechanicalDeskImg from '../assets/images/slider_mechanical_hardware_desk_1797088153470.jpg';
import serverBladeImg from '../assets/images/slider_server_blade_macro_1797088151405.jpg';
import type { ShowcaseImageKey } from '../data/showcaseSlides';

export const SHOWCASE_IMAGES: Record<ShowcaseImageKey, string> = {
  anechoic: anechoicImg,
  serverBlade: serverBladeImg,
  fluidSim: fluidSimImg,
  mechanicalDesk: mechanicalDeskImg,
  lidarTerrain: lidarTerrainImg,
  caustics: causticImg,
  oscilloscope: oscilloscopeImg,
  wireframe: wireframeImg,
  wafer: waferImg,
  bench: benchImg,
  lattice: latticeImg,
  storageNode: storageNodeImg,
};
