import DestinationCard from "./DestinationCard";
import Button from "./ui/Button";
import Heading from "./ui/Heading";
import Section from "./ui/Section";

function Destinations({ destinations = [] }) {
  return (
    <Section variant="gradient" className="popular-section">
        <Heading
          title="Popular Destinations"
          subtitle="Browse the places travelers ask us about most often."
        />

        <div className="tile-row compact">
          {destinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              compact
              subtitle={destination.tours}
            />
          ))}
        </div>

        <Button variant="secondary" className="section-action">View All Destinations</Button>
    </Section>
  );
}

export default Destinations;
