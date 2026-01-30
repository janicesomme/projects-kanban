import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

interface MermaidDiagramProps {
  diagramType: 'flowchart' | 'architecture' | 'mind_map' | 'sequence' | 'pptx';
  title: string;
}

const getMermaidTemplate = (type: string, title: string): string => {
  const title_safe = title.replace(/"/g, '');
  
  switch (type) {
    case 'flowchart':
      return `flowchart TD
    A["${title_safe}"]
    A --> B["Step 1"]
    A --> C["Step 2"]
    A --> D["Step 3"]
    B --> E["Result"]
    C --> E
    D --> E`;

    case 'architecture':
      return `graph TB
    Client["Client/UI"]
    API["API Layer"]
    DB["Database"]
    Service["Service Layer"]
    
    Client --> API
    API --> Service
    Service --> DB
    Service --> API`;

    case 'mind_map':
      return `mindmap
  root((${title_safe}))
    Category 1
      Subcategory 1.1
      Subcategory 1.2
    Category 2
      Subcategory 2.1
      Subcategory 2.2
    Category 3
      Subcategory 3.1`;

    case 'sequence':
      return `sequenceDiagram
    participant User
    participant System
    participant Database
    
    User->>System: Request
    System->>Database: Query
    Database-->>System: Data
    System-->>User: Response`;

    case 'pptx':
      return `graph TD
    A["Slide 1: Title & Overview"]
    B["Slide 2: Problem Statement"]
    C["Slide 3: Solution"]
    D["Slide 4: Implementation"]
    E["Slide 5: Results & Next Steps"]
    
    A --> B
    B --> C
    C --> D
    D --> E`;

    default:
      return '';
  }
};

export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ diagramType, title }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      const diagram = getMermaidTemplate(diagramType, title);
      containerRef.current.innerHTML = `<div class="mermaid">${diagram}</div>`;
      mermaid.contentLoaded();
    }
  }, [diagramType, title]);

  return <div ref={containerRef} className="bg-gray-800 p-4 rounded-lg overflow-auto max-h-96" />;
};
