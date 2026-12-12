import causticImg from '../assets/images/gallery_caustic_glass_optics_1796960069827.jpg';
import benchImg from '../assets/images/gallery_developer_split_desk_1796960070952.jpg';
import waferImg from '../assets/images/gallery_gpu_matrix_wafer_1796960071238.jpg';
import oscilloscopeImg from '../assets/images/gallery_kernel_oscilloscope_bench_1796960069584.jpg';
import wireframeImg from '../assets/images/gallery_shader_wireframe_sculpture_1796960069120.jpg';
import latticeImg from '../assets/images/gallery_spatial_node_lattice_1796960073054.jpg';
import type { GalleryImageKey } from '../data/achievements';

export const GALLERY_IMAGES: Record<GalleryImageKey, string> = {
  caustics: causticImg,
  oscilloscope: oscilloscopeImg,
  wireframe: wireframeImg,
  wafer: waferImg,
  bench: benchImg,
  lattice: latticeImg,
};
