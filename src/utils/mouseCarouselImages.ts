import causticsImg from '../assets/images/gallery_caustic_glass_optics_1796960069827.jpg';
import neuralCompilerImg from '../assets/images/project_neural_compiler_1796879880177.jpg';
import realtimeSynthImg from '../assets/images/project_realtime_synth_1796879880644.jpg';
import raytracerImg from '../assets/images/project_vulkan_raytracer_1796879879892.jpg';
import fluidSimImg from '../assets/images/slider_fluid_simulation_render_1797088154593.jpg';
import lidarTerrainImg from '../assets/images/slider_lidar_pointcloud_terrain_1797088153547.jpg';
import mechanicalDeskImg from '../assets/images/slider_mechanical_hardware_desk_1797088153470.jpg';
import type { MouseCarouselImageKey } from '../data/mouseCarousel';

export const MOUSE_CAROUSEL_IMAGES: Record<MouseCarouselImageKey, string> = {
  raytracer: raytracerImg,
  neuralCompiler: neuralCompilerImg,
  realtimeSynth: realtimeSynthImg,
  caustics: causticsImg,
  fluidSim: fluidSimImg,
  mechanicalDesk: mechanicalDeskImg,
  lidarTerrain: lidarTerrainImg,
};
