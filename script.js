/**
 * BMI Calculator - Simplified Browser-Compatible Version
 */

// BMI Calculator Class using ES6+ features
class BMICalculator {
    constructor() {
        this._currentUnit = "metric";
        this._isCalculating = false;

        // BMI categories configuration
        this.categories = new Map([
            [
                "underweight",
                { min: 0, max: 18.4, color: "info", icon: "fas fa-arrow-down" },
            ],
            [
                "normal",
                {
                    min: 18.5,
                    max: 24.9,
                    color: "success",
                    icon: "fas fa-check-circle",
                },
            ],
            [
                "overweight",
                {
                    min: 25,
                    max: 29.9,
                    color: "warning",
                    icon: "fas fa-exclamation-triangle",
                },
            ],
            [
                "obese",
                {
                    min: 30,
                    max: Infinity,
                    color: "danger",
                    icon: "fas fa-exclamation-circle",
                },
            ],
        ]);

        // Health recommendations
        this.recommendations = new Map([
            [
                "underweight",
                "Consider consulting a healthcare provider. Focus on healthy weight gain through balanced nutrition and strength training.",
            ],
            [
                "normal",
                "Excellent! Maintain your current healthy lifestyle with balanced diet and regular exercise.",
            ],
            [
                "overweight",
                "Consider gradual weight loss through portion control, increased physical activity, and lifestyle modifications.",
            ],
            [
                "obese",
                "Consult with healthcare professionals for a comprehensive weight management plan including diet, exercise, and medical support.",
            ],
        ]);

        this.init();
    }

    // Initialize the calculator
    async init() {
        try {
            await this.setupEventListeners();
            this.setupFormValidation();
            console.log("BMI Calculator initialized successfully");
        } catch (error) {
            console.error("Failed to initialize BMI Calculator:", error);
            this.showError(
                "Failed to initialize the calculator. Please refresh the page."
            );
        }
    }

    // Setup event listeners
    async setupEventListeners() {
        const elements = {
            form: document.getElementById("bmiForm"),
            resetBtn: document.getElementById("resetBtn"),
            unitRadios: document.querySelectorAll('input[name="unitSystem"]'),
            inputs: document.querySelectorAll('input[type="number"]'),
        };

        // Form submission
        if (elements.form) {
            elements.form.addEventListener("submit", async (e) => {
                e.preventDefault();
                await this.handleFormSubmit(e);
            });
        }

        // Reset button
        if (elements.resetBtn) {
            elements.resetBtn.addEventListener("click", () => this.resetForm());
        }

        // Unit system change
        elements.unitRadios.forEach((radio) => {
            radio.addEventListener("change", (e) => this.handleUnitChange(e));
        });

        // Input validation
        elements.inputs.forEach((input) => {
            input.addEventListener("input", (e) =>
                this.validateInput(e.target)
            );
            input.addEventListener("blur", (e) => this.validateInput(e.target));
        });
    }

    // Handle form submission
    async handleFormSubmit(event) {
        if (this._isCalculating) return;

        this._isCalculating = true;
        const submitBtn = event.target.querySelector('button[type="submit"]');

        try {
            this.showLoadingState(submitBtn);

            const formData = this.getFormData();

            if (!this.validateFormData(formData)) {
                throw new Error(
                    "Please fill in all required fields with valid values"
                );
            }

            await this.delay(500);
            const bmi = this.calculateBMI(formData);

            await this.displayResults(bmi);
        } catch (error) {
            console.error("BMI Calculation Error:", error);
            this.showError(error.message);
        } finally {
            this._isCalculating = false;
            this.hideLoadingState(submitBtn);
        }
    }

    // Get form data
    getFormData() {
        const weight = parseFloat(document.getElementById("weight").value);

        if (this._currentUnit === "metric") {
            const height = parseFloat(document.getElementById("height").value);
            return { weight, height, unit: "metric" };
        } else {
            const feet = parseFloat(document.getElementById("feet").value) || 0;
            const inches =
                parseFloat(document.getElementById("inches").value) || 0;
            return { weight, feet, inches, unit: "imperial" };
        }
    }

    // Validate form data
    validateFormData({ weight, height, feet, inches, unit }) {
        if (!weight || weight <= 0) return false;

        if (unit === "metric") {
            return height && height > 0;
        } else {
            return feet && feet > 0;
        }
    }

    // Calculate BMI
    calculateBMI({ weight, height, feet, inches, unit }) {
        let bmiValue;

        if (unit === "metric") {
            bmiValue = weight / (height * height);
        } else {
            const totalInches = feet * 12 + inches;
            const heightInMeters = totalInches * 0.0254;
            const weightInKg = weight * 0.453592;
            bmiValue = weightInKg / (heightInMeters * heightInMeters);
        }

        return Math.round(bmiValue * 10) / 10;
    }

    // Display results
    async displayResults(bmi) {
        const category = this.getBMICategory(bmi);
        const elements = {
            initialState: document.getElementById("initialState"),
            resultsDisplay: document.getElementById("resultsDisplay"),
            bmiValue: document.getElementById("bmiValue"),
            categoryBadge: document.getElementById("categoryBadge"),
            categoryText: document.getElementById("categoryText"),
            categoryIcon: document.querySelector(".category-icon"),
            healthRecommendation: document.getElementById(
                "healthRecommendation"
            ),
        };

        await this.animateResultsTransition(elements);
        await this.animateValue(elements.bmiValue, 0, bmi, 1000);
        this.updateCategoryDisplay(elements, category);

        if (elements.healthRecommendation) {
            elements.healthRecommendation.textContent =
                this.recommendations.get(category);
        }

        this.highlightCategoryBar(category);
    }

    // Get BMI category
    getBMICategory(bmi) {
        for (const [category, { min, max }] of this.categories.entries()) {
            if (bmi >= min && bmi <= max) {
                return category;
            }
        }
        return "normal";
    }

    // Animate results transition
    async animateResultsTransition(elements) {
        if (elements.initialState) {
            elements.initialState.style.opacity = "0";
            elements.initialState.style.transform = "translateY(-20px)";
        }

        await this.delay(300);

        if (elements.initialState) {
            elements.initialState.classList.add("d-none");
        }
        if (elements.resultsDisplay) {
            elements.resultsDisplay.classList.remove("d-none");
            elements.resultsDisplay.style.opacity = "1";
        }
    }

    // Animate numeric value
    async animateValue(element, start, end, duration) {
        if (!element) return;

        const startTime = Date.now();

        return new Promise((resolve) => {
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);

                const easeOut = 1 - Math.pow(1 - progress, 3);
                const current = start + (end - start) * easeOut;

                element.textContent = current.toFixed(1);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    resolve();
                }
            };

            requestAnimationFrame(animate);
        });
    }

    // Update category display
    updateCategoryDisplay(elements, category) {
        const categoryNames = {
            underweight: "Underweight",
            normal: "Normal Weight",
            overweight: "Overweight",
            obese: "Obese",
        };

        if (elements.categoryBadge) {
            elements.categoryBadge.className = `category-badge py-3 px-4 rounded-3 fw-semibold fs-5 ${category}`;
        }
        if (elements.categoryText) {
            elements.categoryText.textContent = categoryNames[category];
        }
        if (elements.categoryIcon) {
            const categoryData = this.categories.get(category);
            elements.categoryIcon.className = `${categoryData.icon} me-2`;
        }
    }

    // Highlight category bar
    highlightCategoryBar(category) {
        document.querySelectorAll(".category-bar").forEach((bar) => {
            bar.classList.remove("active");
        });

        const activeBar = document.querySelector(
            `[data-category="${category}"]`
        );
        if (activeBar) {
            activeBar.classList.add("active");
        }
    }

    // Handle unit change
    handleUnitChange(event) {
        this._currentUnit = event.target.value;
        const metricHeight = document.getElementById("metricHeight");
        const imperialHeight = document.getElementById("imperialHeight");
        const weightUnit = document.getElementById("weightUnit");
        const weightHelp = document.getElementById("weightHelp");

        if (this._currentUnit === "metric") {
            if (metricHeight) metricHeight.classList.remove("d-none");
            if (imperialHeight) imperialHeight.classList.add("d-none");
            if (weightUnit) weightUnit.textContent = "kg";
            if (weightHelp)
                weightHelp.textContent = "Enter weight in kilograms";

            const feetInput = document.getElementById("feet");
            const inchesInput = document.getElementById("inches");
            if (feetInput) feetInput.value = "";
            if (inchesInput) inchesInput.value = "";
        } else {
            if (metricHeight) metricHeight.classList.add("d-none");
            if (imperialHeight) imperialHeight.classList.remove("d-none");
            if (weightUnit) weightUnit.textContent = "lb";
            if (weightHelp) weightHelp.textContent = "Enter weight in pounds";

            const heightInput = document.getElementById("height");
            if (heightInput) heightInput.value = "";
        }

        this.clearValidationStates();
    }

    // Validate input
    validateInput(input) {
        const value = parseFloat(input.value);
        const min = parseFloat(input.min);
        const max = parseFloat(input.max);

        let isValid = true;
        let errorMessage = "";

        if (!input.value) {
            isValid = false;
            errorMessage = "This field is required";
        } else if (value < min) {
            isValid = false;
            errorMessage = `Value must be at least ${min}`;
        } else if (max && value > max) {
            isValid = false;
            errorMessage = `Value must not exceed ${max}`;
        }

        this.updateInputValidation(input, isValid, errorMessage);
        return isValid;
    }

    // Update input validation UI
    updateInputValidation(input, isValid, errorMessage) {
        const feedbackElement =
            input.parentNode.parentNode.querySelector(".invalid-feedback");

        if (isValid) {
            input.classList.remove("is-invalid");
            input.classList.add("is-valid");
            if (feedbackElement) feedbackElement.textContent = "";
        } else {
            input.classList.remove("is-valid");
            input.classList.add("is-invalid");
            if (feedbackElement) feedbackElement.textContent = errorMessage;
        }
    }

    // Setup form validation
    setupFormValidation() {
        const form = document.getElementById("bmiForm");
        if (!form) return;

        form.querySelectorAll('input[type="number"]').forEach((input) => {
            input.addEventListener("keypress", (e) => {
                if (
                    [46, 8, 9, 27, 13, 110, 190].indexOf(e.keyCode) !== -1 ||
                    (e.keyCode === 65 && e.ctrlKey === true) ||
                    (e.keyCode >= 35 && e.keyCode <= 40)
                ) {
                    return;
                }
                if (
                    (e.shiftKey || e.keyCode < 48 || e.keyCode > 57) &&
                    (e.keyCode < 96 || e.keyCode > 105)
                ) {
                    e.preventDefault();
                }
            });
        });
    }

    // Reset form
    resetForm() {
        const form = document.getElementById("bmiForm");
        const initialState = document.getElementById("initialState");
        const resultsDisplay = document.getElementById("resultsDisplay");

        if (resultsDisplay && !resultsDisplay.classList.contains("d-none")) {
            resultsDisplay.style.opacity = "0";
            setTimeout(() => {
                resultsDisplay.classList.add("d-none");
                if (initialState) {
                    initialState.classList.remove("d-none");
                    initialState.style.opacity = "1";
                }
            }, 300);
        }

        if (form) form.reset();

        const metricRadio = document.getElementById("metric");
        if (metricRadio) {
            metricRadio.checked = true;
            this._currentUnit = "metric";
            this.handleUnitChange({ target: { value: "metric" } });
        }

        this.clearValidationStates();

        document.querySelectorAll(".category-bar").forEach((bar) => {
            bar.classList.remove("active");
        });

        setTimeout(() => {
            const weightInput = document.getElementById("weight");
            if (weightInput) weightInput.focus();
        }, 100);
    }

    // Clear validation states
    clearValidationStates() {
        document.querySelectorAll(".form-control").forEach((input) => {
            input.classList.remove("is-valid", "is-invalid");
        });

        document.querySelectorAll(".invalid-feedback").forEach((feedback) => {
            feedback.textContent = "";
        });
    }

    // Show loading state
    showLoadingState(button) {
        if (!button) return;
        button.disabled = true;
        button.innerHTML =
            '<i class="fas fa-spinner fa-spin me-2"></i>Calculating...';
    }

    // Hide loading state
    hideLoadingState(button) {
        if (!button) return;
        button.disabled = false;
        button.innerHTML =
            '<i class="fas fa-calculator me-2"></i>Calculate BMI';
    }

    // Show error message
    showError(message) {
        const toast = document.createElement("div");
        toast.className =
            "alert alert-danger alert-dismissible fade show position-fixed";
        toast.style.cssText =
            "top: 20px; right: 20px; z-index: 9999; min-width: 300px;";
        toast.innerHTML = `
            <strong>Error:</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
    }

    // Utility delay function
    delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    try {
        console.log("Initializing BMI Calculator...");
        const calculator = new BMICalculator();

        // Make available globally for debugging
        window.BMICalculator = calculator;

        console.log("BMI Calculator loaded successfully");
    } catch (error) {
        console.error("Failed to initialize BMI Calculator:", error);

        const errorDiv = document.createElement("div");
        errorDiv.className = "alert alert-danger m-3";
        errorDiv.innerHTML = `
            <h4>Application Error</h4>
            <p>Sorry, the BMI Calculator failed to load properly. Please refresh the page and try again.</p>
            <p class="mb-0"><small>Error: ${error.message}</small></p>
        `;
        document.body.insertBefore(errorDiv, document.body.firstChild);
    }
});
