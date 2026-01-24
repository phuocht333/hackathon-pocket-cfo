"""
Base Agent class following Interface Segregation and Dependency Inversion principles.
All agents inherit from this base class for consistent behavior.
"""

from abc import ABC, abstractmethod
from typing import Any, Generic, TypeVar

import google.generativeai as genai
from opik import track

InputT = TypeVar("InputT")
OutputT = TypeVar("OutputT")


class BaseAgent(ABC, Generic[InputT, OutputT]):
    """
    Abstract base class for all agents.
    
    Follows:
    - Single Responsibility: Each agent does one thing
    - Open/Closed: Extend without modifying base
    - Dependency Inversion: Depends on Gemini abstraction
    """
    
    def __init__(
        self,
        model: genai.GenerativeModel,
        temperature: float = 0.1,
    ) -> None:
        """
        Initialize the agent.
        
        Args:
            model: Gemini GenerativeModel instance (injected dependency)
            temperature: Sampling temperature (lower = more deterministic)
        """
        self.model = model
        self.temperature = temperature
        self._generation_config = genai.GenerationConfig(
            temperature=temperature,
        )
    
    @property
    @abstractmethod
    def name(self) -> str:
        """Agent name for tracing and logging."""
        pass
    
    @property
    @abstractmethod
    def system_prompt(self) -> str:
        """System prompt defining agent behavior."""
        pass
    
    @abstractmethod
    def _parse_response(self, response: str) -> OutputT:
        """
        Parse LLM response into structured output.
        
        Args:
            response: Raw LLM response text
            
        Returns:
            Parsed and validated output
        """
        pass
    
    @abstractmethod
    def _format_input(self, input_data: InputT) -> str:
        """
        Format input data for the LLM prompt.
        
        Args:
            input_data: Raw input data
            
        Returns:
            Formatted string for the user message
        """
        pass
    
    def _call_llm(self, user_message: str) -> str:
        """
        Make a call to the Gemini LLM.
        
        Args:
            user_message: The user message to send
            
        Returns:
            The model's response content
        """
        # Combine system prompt with user message for Gemini
        full_prompt = f"{self.system_prompt}\n\n---\n\n{user_message}"
        
        response = self.model.generate_content(
            full_prompt,
            generation_config=self._generation_config,
        )
        
        return response.text or ""
    
    @track(capture_input=True, capture_output=True)
    def run(self, input_data: InputT) -> OutputT:
        """
        Execute the agent's main task.
        
        This method is decorated with @track for Opik observability.
        
        Args:
            input_data: Input data for the agent
            
        Returns:
            Structured output from the agent
        """
        formatted_input = self._format_input(input_data)
        raw_response = self._call_llm(formatted_input)
        return self._parse_response(raw_response)
    
    def __repr__(self) -> str:
        return f"{self.__class__.__name__}(model={self.model.model_name})"
