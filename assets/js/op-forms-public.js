(function($) {
    'use strict';

    $(document).ready(function() {
        $('.op-form-wrapper').each(function() {
            new OPForm($(this));
        });
    });

    function OPForm($wrapper) {
        this.$wrapper = $wrapper;
        this.formId = $wrapper.data('form-id');
        this.$content = $wrapper.find('.op-form-content');
        this.$progress = $wrapper.find('.op-form-progress-text');

        // Parse config with error handling
        var configData = $wrapper.data('form-config');

        try {
            // If configData is already an object, use it directly
            if (typeof configData === 'object') {
                this.config = configData;
            } else if (typeof configData === 'string') {
                this.config = JSON.parse(configData);
            } else {
                throw new Error('Invalid config data type: ' + typeof configData);
            }
        } catch (e) {
            console.error('Form config parse error:', e);
            console.error('Config data:', configData);
            this.showError('Form configuration error: ' + e.message);
            return;
        }

        this.currentIndex = 0;
        this.answers = {};

        this.init();
    }

    OPForm.prototype.init = function() {
        if (!this.config.questions || this.config.questions.length === 0) {
            this.showError('No questions configured for this form.');
            return;
        }

        this.renderQuestion();
    };

    OPForm.prototype.renderQuestion = function() {
        const question = this.config.questions[this.currentIndex];
        const totalQuestions = this.config.questions.length;
        const currentNum = this.currentIndex + 1;

        // Update progress
        this.$progress.text(currentNum + ' / ' + totalQuestions);

        // Build question HTML
        let html = '<div class="op-question">';
        html += '<div class="op-question-label">' + this.escapeHtml(question.label) + '</div>';

        // Support both 'description' and 'caption' for backwards compatibility
        const description = question.description || question.caption;
        if (description) {
            html += '<div class="op-question-caption">' + this.escapeHtml(description) + '</div>';
        }

        html += '<div class="op-question-input">';
        html += this.renderInput(question);
        html += '</div>';

        html += '<div class="op-question-error" style="display:none;"></div>';

        html += '<div class="op-question-nav">';
        if (this.currentIndex > 0) {
            html += '<button type="button" class="op-btn op-btn-back">Back</button>';
        }
        html += '<button type="button" class="op-btn op-btn-next op-btn-primary">Next</button>';
        html += '</div>';

        html += '</div>';

        this.$content.html(html);

        // Pre-fill answer if exists
        if (this.answers[question.id] !== undefined) {
            this.prefillAnswer(question);
        }

        this.attachEvents();
    };

    OPForm.prototype.renderInput = function(question) {
        let html = '';

        switch (question.type) {
            case 'short_text':
                html = '<input type="text" class="op-input op-input-text" data-question-id="' +
                       this.escapeHtml(question.id) + '" />';
                break;

            case 'long_text':
                html = '<textarea class="op-input op-input-textarea" rows="4" data-question-id="' +
                       this.escapeHtml(question.id) + '"></textarea>';
                break;

            case 'phone':
                html = '<input type="tel" class="op-input op-input-phone" data-question-id="' +
                       this.escapeHtml(question.id) + '" />';
                break;

            case 'email':
                html = '<input type="email" class="op-input op-input-email" data-question-id="' +
                       this.escapeHtml(question.id) + '" />';
                break;

            case 'number':
                html = '<input type="number" class="op-input op-input-number" data-question-id="' +
                       this.escapeHtml(question.id) + '" />';
                break;

            case 'single_choice':
                html = '<div class="op-input-choices">';
                (question.options || []).forEach((option, index) => {
                    html += '<label class="op-choice-label">';
                    html += '<input type="radio" name="' + this.escapeHtml(question.id) +
                            '" value="' + this.escapeHtml(option.value) +
                            '" class="op-input-radio" data-question-id="' +
                            this.escapeHtml(question.id) + '" />';
                    html += '<span class="op-choice-text">' + this.escapeHtml(option.label) + '</span>';
                    html += '</label>';
                });
                html += '</div>';
                break;

            case 'multiple_choice':
                html = '<div class="op-input-choices">';
                (question.options || []).forEach((option, index) => {
                    html += '<label class="op-choice-label">';
                    html += '<input type="checkbox" value="' + this.escapeHtml(option.value) +
                            '" class="op-input-checkbox" data-question-id="' +
                            this.escapeHtml(question.id) + '" />';
                    html += '<span class="op-choice-text">' + this.escapeHtml(option.label) + '</span>';
                    html += '</label>';
                });
                html += '</div>';
                break;

            case 'dropdown':
                html = '<select class="op-input op-input-select" data-question-id="' +
                       this.escapeHtml(question.id) + '">';
                html += '<option value="">Select an option</option>';
                (question.options || []).forEach((option, index) => {
                    html += '<option value="' + this.escapeHtml(option.value) + '">' +
                            this.escapeHtml(option.label) + '</option>';
                });
                html += '</select>';
                break;
        }

        return html;
    };

    OPForm.prototype.prefillAnswer = function(question) {
        const answer = this.answers[question.id];

        switch (question.type) {
            case 'short_text':
            case 'long_text':
            case 'phone':
            case 'email':
            case 'number':
                $('.op-input[data-question-id="' + question.id + '"]').val(answer);
                break;

            case 'single_choice':
                $('input[name="' + question.id + '"][value="' + answer + '"]').prop('checked', true);
                break;

            case 'multiple_choice':
                if (Array.isArray(answer)) {
                    answer.forEach(val => {
                        $('.op-input-checkbox[data-question-id="' + question.id + '"][value="' + val + '"]')
                            .prop('checked', true);
                    });
                }
                break;

            case 'dropdown':
                $('.op-input-select[data-question-id="' + question.id + '"]').val(answer);
                break;
        }
    };

    OPForm.prototype.attachEvents = function() {
        const self = this;

        this.$content.find('.op-btn-next').on('click', function() {
            self.handleNext();
        });

        this.$content.find('.op-btn-back').on('click', function() {
            self.handleBack();
        });

        // Allow Enter key to proceed (except for textarea)
        this.$content.find('.op-input:not(textarea)').on('keypress', function(e) {
            if (e.which === 13) {
                e.preventDefault();
                self.handleNext();
            }
        });
    };

    OPForm.prototype.handleNext = function() {
        const question = this.config.questions[this.currentIndex];

        // Collect answer
        const answer = this.collectAnswer(question);

        // Validate
        if (question.required) {
            if (!this.validateAnswer(answer, question.type)) {
                this.showQuestionError('This field is required.');
                return;
            }
        }

        // Hide error
        this.hideQuestionError();

        // Save answer
        this.answers[question.id] = answer;

        // Determine next step
        if (question.next) {
            if (question.next === 'end') {
                this.finishForm();
            } else {
                // Find question by ID
                const nextIndex = this.config.questions.findIndex(q => q.id === question.next);
                if (nextIndex >= 0) {
                    this.currentIndex = nextIndex;
                    this.renderQuestion();
                } else {
                    // Fallback: end form
                    this.finishForm();
                }
            }
        } else {
            // Default: next question or finish
            if (this.currentIndex < this.config.questions.length - 1) {
                this.currentIndex++;
                this.renderQuestion();
            } else {
                this.finishForm();
            }
        }
    };

    OPForm.prototype.handleBack = function() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.renderQuestion();
        }
    };

    OPForm.prototype.collectAnswer = function(question) {
        switch (question.type) {
            case 'short_text':
            case 'long_text':
            case 'phone':
            case 'email':
            case 'number':
            case 'dropdown':
                return $('.op-input[data-question-id="' + question.id + '"]').val();

            case 'single_choice':
                return $('input[name="' + question.id + '"]:checked').val() || '';

            case 'multiple_choice':
                const values = [];
                $('.op-input-checkbox[data-question-id="' + question.id + '"]:checked').each(function() {
                    values.push($(this).val());
                });
                return values;

            default:
                return '';
        }
    };

    OPForm.prototype.validateAnswer = function(answer, type) {
        if (type === 'multiple_choice') {
            return Array.isArray(answer) && answer.length > 0;
        }
        return answer !== '' && answer !== null && answer !== undefined;
    };

    OPForm.prototype.showQuestionError = function(message) {
        this.$content.find('.op-question-error').text(message).slideDown();
    };

    OPForm.prototype.hideQuestionError = function() {
        this.$content.find('.op-question-error').slideUp();
    };

    OPForm.prototype.finishForm = function() {
        // Evaluate segment
        const segment = this.evaluateSegment();

        // Determine behavior
        let shouldRedirect = false;
        let redirectUrl = '';
        let thankyouData = null;

        if (segment) {
            if (segment.behavior === 'redirect' && segment.redirectUrl) {
                shouldRedirect = true;
                redirectUrl = segment.redirectUrl;
            } else {
                thankyouData = {
                    title: segment.ctaTitle || 'Asante kwa kujibu maswali.',
                    desc: segment.ctaDesc || '',
                    btnLabel: segment.ctaBtnLabel || '',
                    btnUrl: segment.ctaBtnUrl || ''
                };
            }
        } else {
            thankyouData = {
                title: 'Asante kwa kujibu maswali.',
                desc: '',
                btnLabel: '',
                btnUrl: ''
            };
        }

        // Submit form via AJAX
        this.submitForm(segment ? segment.id : '', shouldRedirect, redirectUrl, thankyouData);
    };

    OPForm.prototype.evaluateSegment = function() {
        if (!this.config.segmentsEnabled || !this.config.segments || this.config.segments.length === 0) {
            return null;
        }

        // Iterate segments in order
        for (let i = 0; i < this.config.segments.length; i++) {
            const segment = this.config.segments[i];
            if (this.evaluateConditions(segment.conditions)) {
                return segment;
            }
        }

        return null;
    };

    OPForm.prototype.evaluateConditions = function(conditions) {
        if (!conditions || conditions.length === 0) {
            return false;
        }

        // All conditions must match (AND logic)
        for (let i = 0; i < conditions.length; i++) {
            const cond = conditions[i];
            const answer = this.answers[cond.questionId];

            let matches = false;

            if (cond.op === 'equals') {
                if (Array.isArray(answer)) {
                    // For multiple choice, check if value is in array
                    matches = answer.includes(cond.value);
                } else {
                    matches = String(answer) === String(cond.value);
                }
            } else if (cond.op === 'not_equals') {
                if (Array.isArray(answer)) {
                    matches = !answer.includes(cond.value);
                } else {
                    matches = String(answer) !== String(cond.value);
                }
            }

            if (!matches) {
                return false;
            }
        }

        return true;
    };

    OPForm.prototype.submitForm = function(segmentId, shouldRedirect, redirectUrl, thankyouData) {
        const self = this;

        // Show loading
        this.$content.html('<div class="op-form-loading">Submitting...</div>');

        $.ajax({
            url: opFormsAjax.ajaxurl,
            type: 'POST',
            data: {
                action: 'op_forms_submit',
                nonce: opFormsAjax.nonce,
                formId: this.formId,
                answers: JSON.stringify(this.answers),
                segment: segmentId
            },
            success: function(response) {
                if (shouldRedirect) {
                    window.location.href = redirectUrl;
                } else {
                    self.showThankYou(thankyouData);
                }
            },
            error: function() {
                if (shouldRedirect) {
                    window.location.href = redirectUrl;
                } else {
                    self.showThankYou(thankyouData);
                }
            }
        });
    };

    OPForm.prototype.showThankYou = function(data) {
        let html = '<div class="op-form-thankyou">';
        html += '<h2 class="op-thankyou-title">' + this.escapeHtml(data.title) + '</h2>';

        if (data.desc) {
            html += '<p class="op-thankyou-desc">' + this.escapeHtml(data.desc) + '</p>';
        }

        if (data.btnLabel && data.btnUrl) {
            html += '<a href="' + this.escapeHtml(data.btnUrl) + '" class="op-btn op-btn-primary op-btn-cta">' +
                    this.escapeHtml(data.btnLabel) + '</a>';
        }

        html += '</div>';

        this.$content.html(html);
        this.$progress.text('');
    };

    OPForm.prototype.showError = function(message) {
        this.$content.html('<div class="op-form-error">' + this.escapeHtml(message) + '</div>');
    };

    OPForm.prototype.escapeHtml = function(text) {
        if (text === null || text === undefined) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, m => map[m]);
    };

})(jQuery);
