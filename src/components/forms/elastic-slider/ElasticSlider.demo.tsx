import { ElasticSlider } from "./ElasticSlider";

export default function ElasticSliderDemo() {
  return <ElasticSlider label="How strong do you like it?" defaultValue={62} format={(value) => `${value}%`} />;
}
